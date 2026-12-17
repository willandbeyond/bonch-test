const SPREADSHEET_ID = '1tndDhlRDieNaZKxocxe-oyYKTKmGF-R2yx2fgFQwvJE';
const PUBLISH_PATH_ = 'snapshot-data.js';
const PUBLISH_BRANCH_ = 'main';
const PUBLISH_REPOS_ = [
  { id: 'test', name: 'Test', repo: 'willandbeyond/bonch-test' },
  { id: 'live', name: 'Live', repo: 'willandbeyond/bonch-fyi' }
];

function doGet(e) {
  if (e && e.parameter && e.parameter.page === 'publish') {
    assertPublisher_();
    return HtmlService.createHtmlOutputFromFile('Publish')
      .setTitle('Publish Trains to bonch.fyi');
  }
  return HtmlService.createTemplateFromFile('Map')
    .evaluate()
    .setTitle('Amtrak System Completion')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🚆 Publish')
    .addItem('Preview changes', 'showPublishDialog')
    .addToUi();
}

function showPublishDialog() {
  assertPublisher_();
  SpreadsheetApp.getUi().showModalDialog(
    HtmlService.createHtmlOutputFromFile('Publish')
      .setWidth(550)
      .setHeight(650),
    'Publish to bonch.fyi'
  );
}

// =====================================================
// SHARED HELPERS
// =====================================================

function sheet_(ss, name) {
  const s = ss.getSheetByName(name);
  if (!s) throw new Error('Missing sheet: ' + name);
  return s;
}

function headerIndex_(headers, names) {
  const h = headers.map(x => String(x || '').trim().toLowerCase());
  for (const name of names) {
    const i = h.indexOf(name.toLowerCase());
    if (i >= 0) return i;
  }
  return -1;
}

function containingHeader_(headers, term) {
  return headers.findIndex(x =>
    String(x || '').toLowerCase().includes(term.toLowerCase())
  );
}

function requiredColumn_(headers, names, sheetName) {
  const i = headerIndex_(headers, names);
  if (i < 0) {
    throw new Error('Missing column on ' + sheetName + ': ' + names[0]);
  }
  return i;
}

function segmentIds_(token) {
  return String(token || '')
    .split(';')
    .map(x => x.trim())
    .filter(Boolean);
}

function dateString_(value) {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return '';
  return (d.getMonth() + 1) + '/' + d.getDate() +
    '/' + String(d.getFullYear()).slice(-2);
}

function stationNames_(sheet) {
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0] || [];

  let codeCol = headerIndex_(headers,
    ['stop_id', 'station code', 'station_code', 'code']);
  let nameCol = headerIndex_(headers,
    ['stop_name', 'station name', 'station_name', 'name']);

  if (codeCol < 0 && rows.length > 1) {
    let bestScore = -1;
    for (let c = 0; c < headers.length; c++) {
      let checked = 0, matches = 0;
      for (let r = 1; r < Math.min(rows.length, 200); r++) {
        const v = String(rows[r][c] || '').trim();
        if (!v) continue;
        checked++;
        if (/^[A-Z]{3}$/.test(v)) matches++;
      }
      const score = checked ? matches / checked : 0;
      if (score > bestScore) {
        bestScore = score;
        codeCol = c;
      }
    }
    if (bestScore < 0.5) codeCol = -1;
  }

  if (nameCol < 0 && rows.length > 1) {
    let bestScore = -Infinity;
    for (let c = 0; c < headers.length; c++) {
      if (c === codeCol) continue;
      const h = String(headers[c] || '').toLowerCase();
      if (/url|link|lat|lon/.test(h)) continue;

      let score = 0, checked = 0;
      for (let r = 1; r < Math.min(rows.length, 200); r++) {
        const v = String(rows[r][c] || '').trim();
        if (!v) continue;
        checked++;
        if (/^https?:\/\/|^www\./i.test(v)) {
          score -= 10;
          continue;
        }
        if (/^-?\d+(\.\d+)?$/.test(v)) {
          score -= 3;
          continue;
        }
        if (v.length >= 4 && /[A-Za-z]/.test(v)) score += 2;
        if (/\s/.test(v)) score++;
        if (/station|center|centre|terminal|airport|junction/i.test(v)) {
          score++;
        }
      }
      if (checked && score > bestScore) {
        bestScore = score;
        nameCol = c;
      }
    }
  }

  const names = {};
  if (codeCol >= 0 && nameCol >= 0) {
    rows.slice(1).forEach(row => {
      const code = String(row[codeCol] || '').trim().toUpperCase();
      const name = String(row[nameCol] || '').trim();
      if (code && name) names[code] = name;
    });
  }
  return names;
}

// =====================================================
// MAP DATA — SAME PUBLIC INTERFACE AS BEFORE
// =====================================================

function getMapData() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const mapSheet = sheet_(ss, 'Map Data');
  const tripsSheet = sheet_(ss, 'Trips');
  const stationsSheet = sheet_(ss, 'Stations');
  const lookupSheet = sheet_(ss, 'Trip Lookup');

  const stationNames = stationNames_(stationsSheet);
  const lookup = lookupSheet.getDataRange().getValues();
  const lh = lookup[0] || [];
  const keyCol = requiredColumn_(lh, ['key'], 'Trip Lookup');

  let lookupTokenCol = headerIndex_(lh,
    ['segment token', 'segment token (backend)', 'segment_token']);
  if (lookupTokenCol < 0) {
    lookupTokenCol = containingHeader_(lh, 'segment token');
  }
  if (lookupTokenCol < 0) {
    throw new Error('Missing segment token column on Trip Lookup');
  }

  const servicesBySegment = {};
  lookup.slice(1).forEach(row => {
    const key = String(row[keyCol] || '').trim();
    const token = row[lookupTokenCol];
    if (!key || !token || !key.includes('|')) return;

    const service = key.substring(0, key.indexOf('|')).trim();
    if (!service) return;

    new Set(segmentIds_(token)).forEach(id => {
      if (!servicesBySegment[id]) {
        servicesBySegment[id] = new Set();
      }
      servicesBySegment[id].add(service);
    });
  });

  const trips = tripsSheet.getDataRange().getValues();
  const th = trips[0] || [];
  const dateCol = requiredColumn_(th, ['date'], 'Trips');

  let tokenCol = headerIndex_(th,
    ['segment token', 'segment token (backend)', 'segment_token']);
  if (tokenCol < 0) tokenCol = containingHeader_(th, 'segment token');
  if (tokenCol < 0) {
    throw new Error('Missing segment token column on Trips');
  }

  const firstRidden = {};
  const rideCounts = {};

  trips.slice(1).forEach(row => {
    const value = row[dateCol];
    const token = row[tokenCol];
    if (!value || !token) return;

    const d = value instanceof Date ? value : new Date(value);
    if (isNaN(d.getTime())) return;

    new Set(segmentIds_(token)).forEach(id => {
      rideCounts[id] = (rideCounts[id] || 0) + 1;
      if (!firstRidden[id] || d < firstRidden[id]) {
        firstRidden[id] = d;
      }
    });
  });

  const mapRows = mapSheet.getDataRange().getValues();
  const mh = mapRows[0] || [];
  const idCol = requiredColumn_(mh,
    ['segment id', 'segment_id'], 'Map Data');
  const milesCol = requiredColumn_(mh, ['miles'], 'Map Data');
  const fromCol = requiredColumn_(mh,
    ['from', 'from code', 'from_code'], 'Map Data');
  const toCol = requiredColumn_(mh,
    ['to', 'to code', 'to_code'], 'Map Data');

  let geometryCol = headerIndex_(mh,
    ['geometry', 'coordinates', 'points',
     'geometry (gtfs lat,lon pairs)']);
  if (geometryCol < 0) {
    geometryCol = containingHeader_(mh, 'geometry');
  }
  if (geometryCol < 0) {
    throw new Error('Missing geometry column on Map Data');
  }

  const segments = [];
  let totalMiles = 0, riddenMiles = 0, riddenSegments = 0;

  mapRows.slice(1).forEach(row => {
    const id = String(row[idCol] || '').trim();
    if (!id) return;

    const from = String(row[fromCol] || '').trim().toUpperCase();
    const to = String(row[toCol] || '').trim().toUpperCase();
    const miles = Number(row[milesCol]) || 0;

    let points = [];
    const raw = row[geometryCol];

    if (Array.isArray(raw)) {
      points = raw;
    } else if (raw) {
      try {
        const parsed = JSON.parse(String(raw));
        if (Array.isArray(parsed)) points = parsed;
      } catch (_) {
        points = String(raw).split(';').map(pair => {
          const p = pair.split(',').map(Number);
          return p.length >= 2 && p.every(Number.isFinite)
            ? [p[0], p[1]] : null;
        }).filter(Boolean);
      }
    }

    const rideCount = rideCounts[id] || 0;
    const ridden = rideCount > 0;
    totalMiles += miles;

    if (ridden) {
      riddenMiles += miles;
      riddenSegments++;
    }

    segments.push({
      id,
      from,
      to,
      fromName: stationNames[from] || from,
      toName: stationNames[to] || to,
      miles,
      ridden,
      firstRidden: ridden ? dateString_(firstRidden[id]) : '',
      rideCount,
      services: Array.from(servicesBySegment[id] || [])
        .sort((a, b) => a.localeCompare(b)),
      points
    });
  });

  return {
    segments,
    stats: {
      riddenSegments,
      totalSegments: segments.length,
      riddenMiles,
      totalMiles
    }
  };
}

// =====================================================
// AUTHORIZATION AND GITHUB
// =====================================================

function assertPublisher_() {
  const props = PropertiesService.getScriptProperties();
  const allowed = props.getProperty('PUBLISHER_EMAIL');
  const actual = Session.getActiveUser().getEmail();

  if (!allowed || !actual ||
      actual.toLowerCase() !== allowed.trim().toLowerCase()) {
    throw new Error(
      'Publishing unavailable: Google identity could not be ' +
      'verified as the authorized publisher.'
    );
  }
}

function githubRequest_(destination, method, body) {
  const token = PropertiesService.getScriptProperties()
    .getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('GITHUB_TOKEN is not configured.');

  const url = 'https://api.github.com/repos/' +
    destination.repo + '/contents/' + PUBLISH_PATH_ +
    '?ref=' + encodeURIComponent(PUBLISH_BRANCH_);

  const options = {
    method,
    muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    }
  };

  if (body) {
    options.contentType = 'application/json';
    options.payload = JSON.stringify(body);
  }

  const response = UrlFetchApp.fetch(url, options);
  const status = response.getResponseCode();
  let data;

  try {
    data = JSON.parse(response.getContentText());
  } catch (_) {
    throw new Error(destination.name +
      ': unreadable GitHub response, HTTP ' + status);
  }

  if (status < 200 || status >= 300) {
    throw new Error(destination.name + ': GitHub HTTP ' +
      status + ': ' + String(data.message || 'Request failed'));
  }
  return data;
}

function readPublished_(destination) {
  const remote = githubRequest_(destination, 'get');
  const content = Utilities.newBlob(
    Utilities.base64Decode(remote.content.replace(/\s/g, ''))
  ).getDataAsString('UTF-8');

  const match = content.match(
    /^window\.TRAIN_SNAPSHOT\s*=\s*([\s\S]*?);\s*$/
  );
  if (!match) {
    throw new Error(destination.name +
      ': snapshot-data.js has an unexpected format.');
  }

  const data = JSON.parse(match[1]);
  publishedDataVersion_(data);

  return {
    id: destination.id,
    name: destination.name,
    repo: destination.repo,
    sha: remote.sha,
    data
  };
}

function readBothPublished_() {
  return PUBLISH_REPOS_.map(readPublished_);
}

// =====================================================
// BUILD AND VALIDATE SNAPSHOT
// =====================================================

function snapshotSource_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const tripsSheet = sheet_(ss, 'Trips');
  const dashboard = sheet_(ss, 'Dashboard');
  const stationsSheet = sheet_(ss, 'Stations');

  const rows = tripsSheet.getDataRange().getValues();
  const shown = tripsSheet.getDataRange().getDisplayValues();
  const headers = rows[0] || [];

  const c = {};
  [
    'Date', 'Service', 'From', 'To',
    'Accommodation', 'Notes', 'Check',
    'Miles credited', 'Segments credited', 'Segment token (backend)'
  ].forEach(name => {
    c[name] = requiredColumn_(headers, [name], 'Trips');
  });

  const errors = [];
  const warnings = [];
  const trips = [];
  const seen = {};
  const networkRows = sheet_(ss, 'Segments').getDataRange().getValues();
  const networkIdCol = requiredColumn_(networkRows[0], ['Segment ID'], 'Segments');
  const networkMilesCol = requiredColumn_(networkRows[0], ['Miles'], 'Segments');
  const network = new Map();
  networkRows.slice(1).forEach(row => {
    const id = String(row[networkIdCol] || '').trim();
    if (!id) return;
    const miles = Number(row[networkMilesCol]);
    if (network.has(id) || !Number.isFinite(miles) || miles <= 0) {
      errors.push('Invalid or duplicate network segment: ' + id);
    }
    network.set(id, miles);
  });
  const covered = new Set();

  for (let r = 1; r < rows.length; r++) {
    const v = rows[r];
    const f = shown[r];
    if (v.every(x => x === '' || x === null)) continue;

    const line = r + 1;
    const d = v[c.Date];

    if (!(d instanceof Date) || isNaN(d.getTime())) {
      errors.push('Trips row ' + line + ': invalid date');
      continue;
    }

    const date = Utilities.formatDate(d, 'UTC', 'M/d/yy');
    const service = String(v[c.Service] || '').trim();
    const from = String(v[c.From] || '').trim().toUpperCase();
    const to = String(v[c.To] || '').trim().toUpperCase();

    if (!service ||
        !/^[A-Z0-9]{3,5}$/.test(from) ||
        !/^[A-Z0-9]{3,5}$/.test(to) ||
        from === to) {
      errors.push('Trips row ' + line +
        ': invalid service or station pair');
      continue;
    }

    if (String(f[c.Check] || '').trim() !== 'OK') {
      errors.push('Trips row ' + line + ': Check is not OK');
    }

    const miles = Number(v[c['Miles credited']]);
    if (!Number.isFinite(miles) || miles <= 0) {
      errors.push('Trips row ' + line + ': invalid credited mileage');
    }

    const token = String(v[c['Segment token (backend)']] || '');
    if (!/^;[^;]+;/.test(token)) {
      errors.push('Trips row ' + line +
        ': missing or invalid segment token');
    }

    const segments = segmentIds_(token);
    const unique = new Set(segments);
    if (!segments.length || unique.size !== segments.length ||
        segments.length !== Number(v[c['Segments credited']])) {
      errors.push('Trips row ' + line + ': segment count mismatch or duplicate IDs');
    }
    let segmentMiles = 0;
    unique.forEach(id => {
      if (!network.has(id)) {
        errors.push('Trips row ' + line + ': unknown segment ' + id);
      } else {
        segmentMiles += network.get(id);
        covered.add(id);
      }
    });
    if (Math.abs(segmentMiles - miles) >
        0.005 * (segments.length + 1) + 0.000001) {
      errors.push('Trips row ' + line + ': segment mileage mismatch');
    }

    const key = [date, service, from, to].join('|');
    if (seen[key]) {
      warnings.push('Possible duplicate trip: rows ' +
        seen[key] + ' and ' + line);
    }
    seen[key] = line;

    // Only public Notes are included.
    // Private Notes and PDF / Source are never read here.
    trips.push({
      date,
      service,
      from,
      to,
      accommodation: String(v[c.Accommodation] || ''),
      notes: String(v[c.Notes] || ''),
      miles: Number.isFinite(miles) ? miles.toFixed(2) : '',
      segments
    });
  }

  if (!trips.length) {
    errors.push('No trips found. Refusing empty snapshot.');
  }

  const metricRows = dashboard.getRange(2, 1, 7, 2)
    .getDisplayValues();
  const metrics = {};
  metricRows.forEach(row => {
    if (row[0]) metrics[row[0]] = row[1];
  });

  [
    'Unique miles ridden',
    'Total miles logged',
    'Segments ridden',
    'Named services ridden',
    'Trips logged',
    'Total time'
  ].forEach(key => {
    if (!metrics[key]) {
      errors.push('Dashboard metric missing: ' + key);
    }
  });

  const metricNumerator = key => Number(String(metrics[key] || '')
    .split('/')[0].replace(/,/g, '').trim());
  const coveredMiles = Array.from(covered).reduce((sum, id) => sum + network.get(id), 0);
  if (covered.size !== metricNumerator('Segments ridden') ||
      Math.abs(coveredMiles - metricNumerator('Unique miles ridden')) > 0.011) {
    errors.push('Segment coverage differs from Dashboard totals.');
  }

  const dashboardCount = parseInt(metrics['Trips logged'], 10);
  if (dashboardCount !== trips.length) {
    errors.push(
      'Dashboard trip count differs from Trips: ' +
      dashboardCount + ' vs ' + trips.length
    );
  }

  const stationNames = stationNames_(stationsSheet);
  if (!Object.keys(stationNames).length) {
    getMapData().segments.forEach(s => {
      stationNames[s.from] = s.fromName;
      stationNames[s.to] = s.toName;
    });
  }

  trips.forEach(t => {
    if (!stationNames[t.from]) {
      warnings.push('Unknown station: ' + t.from);
    }
    if (!stationNames[t.to]) {
      warnings.push('Unknown station: ' + t.to);
    }
  });

  const serviceRows = dashboard.getRange(13, 1, 44, 3)
    .getDisplayValues();
  const namedServices = serviceRows
    .filter(row => row[0])
    .map(row => ({
      service: row[0],
      ridden: row[1] === 'Yes',
      firstRidden: row[2] || ''
    }));

  if (namedServices.length !== 44) {
    errors.push('Expected 44 named services; found ' +
      namedServices.length);
  }

  return {
    payload: {
      source: 'Google Sheets — Trains',
      spreadsheetId: SPREADSHEET_ID,
      metrics,
      trips,
      stationNames,
      namedServices
    },
    errors,
    warnings
  };
}

// =====================================================
// COMPARISONS
// =====================================================

function publishedDataVersion_(snapshot) {
  const version = snapshot && snapshot.dataVersion;
  if (!Number.isSafeInteger(version) || version < 1) {
    throw new Error('GitHub snapshot has no valid dataVersion.');
  }
  return version;
}

function payloadOnly_(snapshot) {
  const copy = Object.assign({}, snapshot);
  delete copy.dataVersion;
  delete copy.publishedAt;
  return copy;
}

function payloadEqual_(a, b) {
  return JSON.stringify(payloadOnly_(a)) ===
    JSON.stringify(payloadOnly_(b));
}

// Permit only the one-time addition of segment IDs to an otherwise identical snapshot.
function segmentMigration_(test, live, source) {
  if (!Array.isArray(test.trips) || !Array.isArray(live.trips)) return false;
  if (!test.trips.every(t => Array.isArray(t.segments) && t.segments.length) ||
      !live.trips.every(t => !Object.prototype.hasOwnProperty.call(t, 'segments'))) return false;
  const strip = snapshot => Object.assign({}, snapshot, {
    trips: snapshot.trips.map(t => {
      const copy = Object.assign({}, t);
      delete copy.segments;
      return copy;
    })
  });
  return snapshotEqual_(strip(test), live);
}

function snapshotEqual_(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function tripIdentity_(trip) {
  return [
    trip.date, trip.service, trip.from, trip.to
  ].map(x => String(x || '').trim()).join('|');
}

function describeTrip_(trip) {
  return [
    trip.date,
    trip.service,
    trip.from + ' → ' + trip.to
  ].join(' · ');
}

function tripChanges_(previousTrips, currentTrips) {
  const fields = ['accommodation', 'notes', 'miles', 'segments'];
  const names = {
    accommodation: 'Accommodation',
    notes: 'Notes',
    miles: 'Miles credited',
    segments: 'Track segment IDs'
  };

  function groups(trips) {
    const map = {};
    (trips || []).forEach(trip => {
      const key = tripIdentity_(trip);
      if (!map[key]) map[key] = [];
      map[key].push(trip);
    });
    return map;
  }

  const before = groups(previousTrips);
  const after = groups(currentTrips);
  const added = [];
  const removed = [];
  const edited = [];
  const ambiguous = [];

  const keys = new Set(
    Object.keys(before).concat(Object.keys(after))
  );

  keys.forEach(key => {
    const oldList = (before[key] || []).slice();
    const newList = (after[key] || []).slice();

    for (let i = newList.length - 1; i >= 0; i--) {
      const match = oldList.findIndex(old =>
        fields.every(field =>
          String(old[field] || '') ===
          String(newList[i][field] || '')
        )
      );
      if (match >= 0) {
        oldList.splice(match, 1);
        newList.splice(i, 1);
      }
    }

    if (oldList.length > 1 || newList.length > 1) {
      const example = newList[0] || oldList[0];
      ambiguous.push(
        'Multiple trips share date/service/stations: ' +
        describeTrip_(example)
      );
    }

    const pairs = Math.min(oldList.length, newList.length);

    for (let i = 0; i < pairs; i++) {
      const changes = fields
        .filter(field =>
          String(oldList[i][field] || '') !==
          String(newList[i][field] || '')
        )
        .map(field => ({
          field: names[field],
          before: String(oldList[i][field] || ''),
          after: String(newList[i][field] || '')
        }));

      if (changes.length) {
        edited.push({
          trip: describeTrip_(newList[i]),
          changes
        });
      }
    }

    oldList.slice(pairs).forEach(trip =>
      removed.push(describeTrip_(trip))
    );
    newList.slice(pairs).forEach(trip =>
      added.push(describeTrip_(trip))
    );
  });

  added.sort();
  removed.sort();
  edited.sort((a, b) => a.trip.localeCompare(b.trip));

  return { added, removed, edited, ambiguous };
}

function metricChanges_(previous, current) {
  const before = previous.metrics || {};
  const after = current.metrics || {};
  const keys = new Set(
    Object.keys(before).concat(Object.keys(after))
  );
  return Array.from(keys)
    .filter(key => before[key] !== after[key])
    .map(key => ({
      label: key,
      before: before[key] || '',
      after: after[key] || ''
    }));
}

// =====================================================
// DUAL-REPOSITORY PUBLICATION PLAN
// =====================================================

function buildPreview_() {
  const source = snapshotSource_();
  const remotes = readBothPublished_();

  const test = remotes[0];
  const live = remotes[1];
  const testVersion = publishedDataVersion_(test.data);
  const liveVersion = publishedDataVersion_(live.data);

  const errors = source.errors.slice();
  const warnings = source.warnings.slice();
  const maxVersion = Math.max(testVersion, liveVersion);

  let mode = 'new';
  let targetSnapshot = null;
  let nextVersion = maxVersion + 1;

  if (testVersion === liveVersion) {
    if (segmentMigration_(test.data, live.data, source.payload)) {
      warnings.push('One-time segment data migration: TEST already contains the authoritative IDs. Both repositories will receive a new matching data version.');
    } else if (!snapshotEqual_(test.data, live.data)) {
      errors.push(
        'Test and live have the same Data version but different ' +
        'snapshot contents. Resolve this before publishing.'
      );
      mode = 'blocked';
    } else if (payloadEqual_(source.payload, test.data)) {
      mode = 'unchanged';
      nextVersion = maxVersion;
      targetSnapshot = test.data;
    }
  } else if (Math.abs(testVersion - liveVersion) === 1) {
    const ahead = testVersion > liveVersion ? test : live;
    const behind = testVersion > liveVersion ? live : test;

    if (payloadEqual_(source.payload, ahead.data)) {
      // One destination already received the new publication.
      // Copy that exact snapshot to the other destination.
      mode = 'recover';
      nextVersion = maxVersion;
      targetSnapshot = ahead.data;
      warnings.push(
        ahead.name + ' already has Data #' + maxVersion +
        '. ' + behind.name + ' will be synchronized without ' +
        'creating a new version.'
      );
    } else {
      mode = 'blocked';
      errors.push(
        'Repositories have different versions and the ' +
        'spreadsheet no longer matches the newer snapshot. ' +
        'Resolve the partial publication before making new changes.'
      );
    }
  } else {
    mode = 'blocked';
    errors.push(
      'Repository data versions differ by more than one. ' +
      'Manual reconciliation is required.'
    );
  }

  // A recovery must not overwrite a newer, unrelated snapshot.
  if (mode === 'recover') {
    const older = testVersion < liveVersion ? test : live;
    if (publishedDataVersion_(older.data) !== nextVersion - 1) {
      errors.push('Unexpected recovery version.');
      mode = 'blocked';
    }
  }

  const reference = mode === 'recover'
    ? (testVersion < liveVersion ? test : live)
    : (segmentMigration_(test.data, live.data, source.payload) ? live : test);

  const tripChanges = tripChanges_(
    reference.data.trips,
    source.payload.trips
  );
  const changedMetrics = metricChanges_(
    reference.data,
    source.payload
  );

  tripChanges.ambiguous.forEach(w => warnings.push(w));

  if (tripChanges.removed.length) {
    warnings.push(
      tripChanges.removed.length +
      ' previously published trip(s) are missing.'
    );
  }

  const unchanged = mode === 'unchanged';

  const destinations = remotes.map(remote => ({
    id: remote.id,
    name: remote.name,
    repo: remote.repo,
    sha: remote.sha,
    version: publishedDataVersion_(remote.data),
    action: mode === 'recover'
      ? (publishedDataVersion_(remote.data) === nextVersion
          ? 'Already updated'
          : 'Synchronize')
      : (mode === 'unchanged' ? 'Up to date' :
         mode === 'blocked' ? 'Blocked' : 'Publish')
  }));

  // The confirmation token covers both GitHub SHAs and the exact
  // source data. A changed sheet or remote snapshot invalidates it.
  const confirmation = Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      JSON.stringify({
        source: source.payload,
        remotes: remotes.map(r => ({
          repo: r.repo,
          sha: r.sha,
          data: r.data
        })),
        mode,
        nextVersion
      })
    )
  );

  return {
    source,
    remotes,
    errors,
    warnings,
    mode,
    nextVersion,
    targetSnapshot,
    destinations,
    tripChanges,
    changedMetrics,
    unchanged,
    confirmation
  };
}

function getPublishPreview() {
  assertPublisher_();
  const p = buildPreview_();

  return {
    errors: p.errors,
    warnings: p.warnings,
    tripChanges: p.tripChanges,
    changedMetrics: p.changedMetrics,
    unchanged: p.unchanged,
    mode: p.mode,
    tripCount: p.source.payload.trips.length,
    currentDataVersion: Math.max.apply(null,
      p.destinations.map(d => d.version)),
    nextDataVersion: p.nextVersion,
    destinations: p.destinations.map(d => ({
      id: d.id,
      name: d.name,
      version: d.version,
      action: d.action
    })),
    confirmation: p.confirmation
  };
}

// =====================================================
// PUBLISH AND PARTIAL-FAILURE RECOVERY
// =====================================================

function writeSnapshot_(remote, snapshot) {
  const destination = PUBLISH_REPOS_.find(d =>
    d.id === remote.id
  );
  if (!destination) throw new Error('Unknown destination.');

  const js = 'window.TRAIN_SNAPSHOT=' +
    JSON.stringify(snapshot) + ';\n';

  const encoded = Utilities.base64Encode(
    Utilities.newBlob(js, 'text/javascript').getBytes()
  );

  const response = githubRequest_(destination, 'put', {
    message: 'data: publish Trains snapshot Data #' +
      snapshot.dataVersion + ' [skip ci]',
    content: encoded,
    sha: remote.sha,
    branch: PUBLISH_BRANCH_
  });

  const sha = response.commit && response.commit.sha;
  if (!sha) {
    throw new Error(destination.name +
      ': GitHub did not return a commit SHA.');
  }

  return {
    id: remote.id,
    name: remote.name,
    status: 'committed',
    dataVersion: snapshot.dataVersion,
    commitSha: sha,
    commitUrl: 'https://github.com/' +
      destination.repo + '/commit/' + sha
  };
}

function publishSnapshot(expectedConfirmation) {
  assertPublisher_();

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    throw new Error('Another publish is in progress.');
  }

  try {
    const p = buildPreview_();

    if (!expectedConfirmation ||
        expectedConfirmation !== p.confirmation) {
      throw new Error(
        'Spreadsheet or GitHub changed since preview. ' +
        'Refresh the preview before publishing.'
      );
    }

    if (p.errors.length || p.mode === 'blocked') {
      throw new Error(
        'Publication blocked: ' + p.errors.join(' | ')
      );
    }

    if (p.unchanged) {
      return {
        status: 'unchanged',
        dataVersion: p.nextVersion,
        destinations: p.destinations.map(d => ({
          id: d.id,
          name: d.name,
          status: 'unchanged',
          dataVersion: d.version
        })),
        message: 'Both repositories already have Data #' +
          p.nextVersion + '. No changes needed.'
      };
    }

    const snapshot = p.mode === 'recover'
      ? p.targetSnapshot
      : Object.assign({}, p.source.payload, {
          dataVersion: p.nextVersion,
          publishedAt: new Date().toISOString()
        });

    const results = [];
    const errors = [];

    // Test first, then live. Each destination is independently
    // checked. A successful commit is never rolled back.
    p.remotes.forEach(remote => {
      if (snapshotEqual_(remote.data, snapshot)) {
        results.push({
          id: remote.id,
          name: remote.name,
          status: 'already-current',
          dataVersion: snapshot.dataVersion
        });
        return;
      }

      try {
        results.push(writeSnapshot_(remote, snapshot));
      } catch (error) {
        errors.push(remote.name + ': ' +
          (error.message || String(error)));
        results.push({
          id: remote.id,
          name: remote.name,
          status: 'failed',
          error: error.message || String(error)
        });
      }
    });

    const failed = results.some(r => r.status === 'failed');

    return {
      status: failed ? 'partial' : 'committed',
      dataVersion: snapshot.dataVersion,
      destinations: results,
      message: failed
        ? 'One or more destinations failed. ' +
          'Refresh the preview and retry synchronization. ' +
          'Do not create another data version. ' +
          errors.join(' | ')
        : 'Data #' + snapshot.dataVersion +
          ' committed to both GitHub repositories. ' +
          'GitHub Pages deployment is not yet confirmed.'
    };
  } finally {
    lock.releaseLock();
  }
}
