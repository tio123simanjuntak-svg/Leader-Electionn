from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route("/api/status", methods=["GET"])
def status():
    return jsonify({
        "status": "success",
        "message": "Backend Leader Election berhasil terhubung!"
    })

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)