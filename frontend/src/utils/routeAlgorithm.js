// Graph-Based Metro Network and Dijkstra / BFS Routing Algorithm
// Avoids blocked/affected emergency stations

export const STATIONS = [
  'Central',
  'Park',
  'Museum',
  'Airport',
  'North',
  'South',
  'East',
  'West'
];

export const EMERGENCY_TYPES = [
  'Fire',
  'Station Blockage',
  'Platform Overcrowding',
  'Medical Emergency',
  'Security Alert'
];

// Logical Adjacency List with Network Distance (km/units)
export const METRO_EDGES = [
  { from: 'Central', to: 'Park', distance: 2, line: 'Interchange Link' },
  { from: 'Central', to: 'North', distance: 6, line: 'Red Line' },
  { from: 'Central', to: 'Museum', distance: 3, line: 'Yellow Line' },
  { from: 'Central', to: 'West', distance: 4, line: 'Blue Line' },
  { from: 'Central', to: 'South', distance: 5, line: 'Blue Line' },
  { from: 'Park', to: 'North', distance: 3, line: 'Green Line' },
  { from: 'Park', to: 'Museum', distance: 4, line: 'Green Line' },
  { from: 'Park', to: 'West', distance: 3, line: 'Green Line' },
  { from: 'North', to: 'Airport', distance: 4, line: 'Express Line' },
  { from: 'Museum', to: 'East', distance: 3, line: 'Yellow Line' },
  { from: 'Museum', to: 'South', distance: 4, line: 'Yellow Line' },
  { from: 'East', to: 'Airport', distance: 5, line: 'Airport Shuttle' },
  { from: 'East', to: 'South', distance: 5, line: 'Orange Line' }
];

// Build bidirectional adjacency map
export function getNetworkGraph() {
  const graph = {};
  STATIONS.forEach(st => {
    graph[st] = [];
  });

  METRO_EDGES.forEach(edge => {
    graph[edge.from].push({ node: edge.to, distance: edge.distance, line: edge.line });
    graph[edge.to].push({ node: edge.from, distance: edge.distance, line: edge.line });
  });

  return graph;
}

// Station 2D visual layout coordinates (for SVG renderer)
export const STATION_LAYOUT = {
  North:   { x: 380, y: 70,  badge: 'N', line: 'North Hub' },
  Airport: { x: 670, y: 70,  badge: 'AIR', line: 'Express Terminal' },
  West:    { x: 100, y: 240, badge: 'W', line: 'West Gateway' },
  Central: { x: 300, y: 240, badge: 'CEN', line: 'Central Grand' },
  Park:    { x: 480, y: 240, badge: 'PRK', line: 'Park Junction' },
  East:    { x: 670, y: 350, badge: 'E', line: 'East Quarter' },
  Museum:  { x: 480, y: 400, badge: 'MUS', line: 'Museum Cultural' },
  South:   { x: 230, y: 410, badge: 'SOU', line: 'South Cross' }
};

/**
 * Generates the safest passenger route avoiding the affected station using Dijkstra's algorithm.
 */
export function generateSafeRoute({ source, destination, affectedStation, emergencyType }) {
  // 1. Validations
  if (!source || !destination) {
    return {
      success: false,
      status: 'No Route Available',
      error: 'Please select both source and destination stations.'
    };
  }

  if (source === destination) {
    return {
      success: false,
      status: 'No Route Available',
      error: 'Source and destination must be different.'
    };
  }

  if (source === affectedStation) {
    return {
      success: false,
      status: 'No Route Available',
      error: `Source station '${source}' is currently blocked due to emergency (${emergencyType || 'Blockage'}). Boarding is suspended.`
    };
  }

  if (destination === affectedStation) {
    return {
      success: false,
      status: 'No Route Available',
      error: `Destination station '${destination}' is currently blocked due to emergency (${emergencyType || 'Blockage'}). Please choose an alternate destination.`
    };
  }

  const graph = getNetworkGraph();

  // Dijkstra data structures
  const distances = {};
  const previous = {};
  const unvisited = new Set(STATIONS);

  STATIONS.forEach(st => {
    distances[st] = Infinity;
    previous[st] = null;
  });

  distances[source] = 0;

  // Mark affected station as blocked (removed from unvisited, never traversed)
  if (affectedStation && unvisited.has(affectedStation)) {
    unvisited.delete(affectedStation);
  }

  while (unvisited.size > 0) {
    // Find unvisited node with smallest distance
    let current = null;
    let minDistance = Infinity;

    for (const node of unvisited) {
      if (distances[node] < minDistance) {
        minDistance = distances[node];
        current = node;
      }
    }

    if (current === null || minDistance === Infinity) {
      break; // All remaining nodes are unreachable
    }

    if (current === destination) {
      break; // Reached target
    }

    unvisited.delete(current);

    // Inspect neighbors
    const neighbors = graph[current] || [];
    for (const neighbor of neighbors) {
      // Must not pass through affected station
      if (neighbor.node === affectedStation) continue;
      if (!unvisited.has(neighbor.node)) continue;

      const alt = distances[current] + neighbor.distance;
      if (alt < distances[neighbor.node]) {
        distances[neighbor.node] = alt;
        previous[neighbor.node] = current;
      }
    }
  }

  // Reconstruct path
  if (distances[destination] === Infinity || !previous[destination] && source !== destination) {
    return {
      success: false,
      status: 'No Route Available',
      source,
      destination,
      affectedStation,
      emergencyType,
      error: 'No safe route available for the selected emergency condition.',
      recommendation: `All connecting paths to '${destination}' are compromised by the blockage at '${affectedStation}'. Await further passenger advisory.`
    };
  }

  const path = [];
  let curr = destination;
  while (curr) {
    path.unshift(curr);
    curr = previous[curr];
  }

  // Reconstruct active edges for visualization
  const activeEdges = [];
  for (let i = 0; i < path.length - 1; i++) {
    activeEdges.push({ from: path[i], to: path[i + 1] });
  }

  const estimatedDistance = distances[destination];
  const stationCount = path.length;
  const pathFormatted = path.join(' → ');

  // Recommendation generation
  let recommendation = `Safely routed from ${source} to ${destination} via ${path.length - 2 > 0 ? path.slice(1, -1).join(', ') : 'direct line'}. Completely bypassed blocked station '${affectedStation}'.`;
  if (emergencyType) {
    recommendation += ` Active protocol: ${emergencyType} contingency redirection.`;
  }

  return {
    success: true,
    status: 'Safe',
    source,
    destination,
    affectedStation,
    emergencyType: emergencyType || 'General Emergency',
    path,
    pathFormatted,
    stationCount,
    estimatedDistance,
    activeEdges,
    recommendation,
    error: null
  };
}
