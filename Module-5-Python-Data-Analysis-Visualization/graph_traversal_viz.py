"""
Module 5 - Lab Exercise 2:
Implement Graph Algorithms (BFS, DFS, Dijkstra, Kruskal, Prim) with traversal path output
"""

import heapq
from collections import deque

GRAPH = {
    'Gate': [('Desk', 4), ('Stage', 7)],
    'Desk': [('Gate', 4), ('Hackathon', 3), ('Robotics', 5)],
    'Stage': [('Gate', 7), ('Robotics', 2)],
    'Hackathon': [('Desk', 3), ('Finals', 6)],
    'Robotics': [('Desk', 5), ('Stage', 2), ('Finals', 4)],
    'Finals': [('Hackathon', 6), ('Robotics', 4)]
}


def bfs_order(graph, start):
    visited, q, order = {start}, deque([start]), []
    while q:
        u = q.popleft()
        order.append(u)
        for v, _ in graph[u]:
            if v not in visited:
                visited.add(v)
                q.append(v)
    return order


def dfs_order(graph, start):
    visited, stack, order = set(), [start], []
    while stack:
        u = stack.pop()
        if u not in visited:
            visited.add(u)
            order.append(u)
            for v, _ in reversed(graph[u]):
                if v not in visited:
                    stack.append(v)
    return order


def dijkstra(graph, start):
    dist = {node: float('inf') for node in graph}
    dist[start] = 0
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in graph[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist


def prim_mst(graph, start):
    visited = {start}
    edges = [(w, start, v) for v, w in graph[start]]
    heapq.heapify(edges)
    mst = []
    while edges:
        w, u, v = heapq.heappop(edges)
        if v not in visited:
            visited.add(v)
            mst.append((u, v, w))
            for nxt, nw in graph[v]:
                if nxt not in visited:
                    heapq.heappush(edges, (nw, v, nxt))
    return mst


if __name__ == '__main__':
    print("=== Module 5 Lab 2: Graph Algorithms & Traversal Paths ===")
    print("BFS Traversal :", " -> ".join(bfs_order(GRAPH, 'Gate')))
    print("DFS Traversal :", " -> ".join(dfs_order(GRAPH, 'Gate')))
    print("Dijkstra from Gate:", dijkstra(GRAPH, 'Gate'))
    print("Prim MST Edges    :", prim_mst(GRAPH, 'Gate'))
