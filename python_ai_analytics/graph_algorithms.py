"""
TechFest Campus Venue Navigation: Graph Traversal Algorithms
JNTUA Autonomous CSE - Unit IV Lab Exercise 1 & Unit V Lab Exercise 2:
"Implement BFS, DFS, and A* algorithms in Python with visualization of traversal paths"
"""

from collections import deque
import heapq

# Campus Venue Map Representation (Adjacency Graph with distances in meters)
VENUE_GRAPH = {
    'Main Gate': [('Registration Desk', 80), ('Parking Area', 50)],
    'Parking Area': [('Main Gate', 50), ('Food Court', 120)],
    'Registration Desk': [('Main Gate', 80), ('Hackathon Arena', 90), ('Seminar Hall', 110)],
    'Hackathon Arena': [('Registration Desk', 90), ('Robotics Lab', 60), ('Food Court', 100)],
    'Seminar Hall': [('Registration Desk', 110), ('Exhibition Grounds', 70)],
    'Robotics Lab': [('Hackathon Arena', 60), ('Incubation Center', 85)],
    'Exhibition Grounds': [('Seminar Hall', 70), ('Food Court', 90)],
    'Food Court': [('Parking Area', 120), ('Hackathon Arena', 100), ('Exhibition Grounds', 90), ('Incubation Center', 75)],
    'Incubation Center': [('Robotics Lab', 85), ('Food Court', 75)]
}

# Heuristic Straight-Line Distance estimate to Incubation Center (for A* search)
HEURISTIC_TO_INCUBATION = {
    'Main Gate': 280,
    'Parking Area': 230,
    'Registration Desk': 210,
    'Hackathon Arena': 130,
    'Seminar Hall': 190,
    'Robotics Lab': 80,
    'Exhibition Grounds': 140,
    'Food Court': 70,
    'Incubation Center': 0
}

def bfs(graph, start, goal):
    """Breadth First Search (BFS) - Explores shallowest nodes first"""
    visited = set([start])
    queue = deque([[start]])

    while queue:
        path = queue.popleft()
        node = path[-1]

        if node == goal:
            return path

        for neighbor, _ in graph.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(path + [neighbor])
    return None

def dfs(graph, start, goal):
    """Depth First Search (DFS) - Explores deepest nodes first"""
    visited = set()
    stack = [[start]]

    while stack:
        path = stack.pop()
        node = path[-1]

        if node == goal:
            return path

        if node not in visited:
            visited.add(node)
            for neighbor, _ in reversed(graph.get(node, [])):
                if neighbor not in visited:
                    stack.append(path + [neighbor])
    return None

def a_star_search(graph, start, goal, heuristics):
    """A* Search - Uses g(n) actual cost + h(n) heuristic cost"""
    # Priority Queue stores: (f_score, g_score, current_node, path)
    pq = [(heuristics[start], 0, start, [start])]
    visited_costs = {start: 0}

    while pq:
        f_cost, g_cost, current, path = heapq.heappop(pq)

        if current == goal:
            return path, g_cost

        for neighbor, weight in graph.get(current, []):
            new_g = g_cost + weight
            if neighbor not in visited_costs or new_g < visited_costs[neighbor]:
                visited_costs[neighbor] = new_g
                f_score = new_g + heuristics.get(neighbor, 0)
                heapq.heappush(pq, (f_score, new_g, neighbor, path + [neighbor]))
    return None, float('inf')

if __name__ == '__main__':
    print("=" * 70)
    print(" TechFest 2026 - Campus Graph Traversal (Unit IV Lab 1 & Unit V Lab 2)")
    print(" Navigation Target: 'Main Gate' ➔ 'Incubation Center'")
    print("=" * 70)

    start_node = 'Main Gate'
    target_node = 'Incubation Center'

    # 1. Breadth First Search
    bfs_path = bfs(VENUE_GRAPH, start_node, target_node)
    print(f"\n1. Breadth First Search (BFS) Traversal Path ({len(bfs_path)} steps):")
    print("   ➔ " + " -> ".join(bfs_path))

    # 2. Depth First Search
    dfs_path = dfs(VENUE_GRAPH, start_node, target_node)
    print(f"\n2. Depth First Search (DFS) Traversal Path ({len(dfs_path)} steps):")
    print("   ➔ " + " -> ".join(dfs_path))

    # 3. A* Optimal Path Search
    astar_path, total_distance = a_star_search(VENUE_GRAPH, start_node, target_node, HEURISTIC_TO_INCUBATION)
    print(f"\n3. A* Search (Heuristic + Actual Distance):")
    print("   ➔ Optimal Route : " + " -> ".join(astar_path))
    print(f"   ➔ Total Distance: {total_distance} meters")
    print("=" * 70)
