from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)

# Mengizinkan website localhost:8000 mengakses API
CORS(app, origins=[
    "http://127.0.0.1:8000/"
])

# Data node awal
nodes = [
    {"id": 1, "name": "Node 1", "status": "active", "role": "Follower"},
    {"id": 2, "name": "Node 2", "status": "active", "role": "Follower"},
    {"id": 3, "name": "Node 3", "status": "active", "role": "Leader"},
    {"id": 4, "name": "Node 4", "status": "active", "role": "Follower"},
    {"id": 5, "name": "Node 5", "status": "active", "role": "Follower"}
]

current_leader = 3
current_algorithm = "Bully"
history = []


def get_active_nodes():
    return [node for node in nodes if node["status"] == "active"]


def get_leader():
    for node in nodes:
        if node["id"] == current_leader and node["status"] == "active":
            return node
    return None


def make_response_data():
    leader = get_leader()
    active = get_active_nodes()

    return {
        "success": True,
        "algorithm": current_algorithm,
        "totalNodes": len(nodes),
        "activeNodes": len(active),
        "failedNodes": len(nodes) - len(active),
        "leader": leader["id"] if leader else None,
        "nodes": nodes,
        "history": history
    }


# =========================
# HOME / STATUS API
# =========================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Leader Election Python API aktif",
        "status": "running",
        "endpoints": [
            "/api/status",
            "/api/nodes",
            "/api/leader",
            "/api/history"
        ]
    })


@app.route("/api/status", methods=["GET"])
def status():
    return jsonify(make_response_data())


@app.route("/api/nodes", methods=["GET"])
def get_nodes():
    return jsonify({
        "success": True,
        "nodes": nodes
    })


@app.route("/api/leader", methods=["GET"])
def leader():
    return jsonify({
        "success": True,
        "leader": get_leader()
    })


@app.route("/api/history", methods=["GET"])
def get_history():
    return jsonify({
        "success": True,
        "history": history
    })


# =========================
# PILIH ALGORITMA
# =========================

@app.route("/api/algorithm", methods=["POST"])
def set_algorithm():
    global current_algorithm

    data = request.get_json(silent=True) or {}
    algorithm = data.get("algorithm", "Bully")

    allowed = ["Bully", "Ring", "Raft"]

    if algorithm not in allowed:
        return jsonify({
            "success": False,
            "message": "Algoritma tidak valid"
        }), 400

    current_algorithm = algorithm

    return jsonify({
        "success": True,
        "algorithm": current_algorithm,
        "message": "Algoritma berhasil dipilih"
    })

# =========================
# NODE FAILURE
# =========================

@app.route("/api/node/fail/<int:node_id>", methods=["POST"])
def fail_node(node_id):
    global current_leader

    node = next((n for n in nodes if n["id"] == node_id), None)

    if node is None:
        return jsonify({"success": False, "message": "Node tidak ditemukan"}), 404

    if node["status"] == "failed":
        return jsonify({"success": False, "message": "Node sudah gagal"}), 400

    node["status"] = "failed"
    node["role"] = "Failed"

    history.append({
        "time": datetime.now().strftime("%H:%M:%S"),
        "event": f"Node {node_id} mengalami kegagalan",
        "algorithm": current_algorithm
    })

    # Jika node yang gagal adalah leader, lakukan pemilihan leader baru
    if current_leader == node_id:
        election()

    return jsonify(make_response_data())


# =========================
# NODE RECOVERY
# =========================

@app.route("/api/node/recover/<int:node_id>", methods=["POST"])
def recover_node(node_id):
    node = next((n for n in nodes if n["id"] == node_id), None)

    if node is None:
        return jsonify({"success": False, "message": "Node tidak ditemukan"}), 404

    node["status"] = "active"
    node["role"] = "Follower"

    history.append({
        "time": datetime.now().strftime("%H:%M:%S"),
        "event": f"Node {node_id} kembali aktif",
        "algorithm": current_algorithm
    })

    return jsonify(make_response_data())


# =========================
# LEADER ELECTION
# =========================

@app.route("/api/election", methods=["POST"])
def start_election():
    election()
    return jsonify(make_response_data())


def election():
    global current_leader

    active_nodes = get_active_nodes()

    if not active_nodes:
        current_leader = None

        history.append({
            "time": datetime.now().strftime("%H:%M:%S"),
            "event": "Tidak ada node aktif untuk menjadi leader",
            "algorithm": current_algorithm
        })

        return

    # Simulasi sederhana: node aktif dengan ID terbesar menjadi leader
    new_leader = max(active_nodes, key=lambda node: node["id"])

    for node in nodes:
        if node["status"] == "active":
            node["role"] = "Follower"

    new_leader["role"] = "Leader"
    current_leader = new_leader["id"]

    history.append({
        "time": datetime.now().strftime("%H:%M:%S"),
        "event": f"Node {current_leader} terpilih menjadi leader",
        "algorithm": current_algorithm
    })


# =========================
# RESET SIMULASI
# =========================

@app.route("/api/reset", methods=["POST"])
def reset():
    global current_leader, current_algorithm

    for node in nodes:
        node["status"] = "active"
        node["role"] = "Follower"

    nodes[2]["role"] = "Leader"
    current_leader = 3
    current_algorithm = "Bully"
    history.clear()

    return jsonify({
        "success": True,
        "message": "Simulasi berhasil direset",
        **make_response_data()
    })


# =========================
# RUN SERVER
# =========================

if __name__ == "__main__":
    print("===================================")
    print(" LEADER ELECTION PYTHON API")
    print("===================================")
    print("Server berjalan di http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=True)