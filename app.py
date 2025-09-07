from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Permite que o GitHub Pages acesse a API

# Usuário fixo
USUARIO = "nutri"
SENHA = "1234"

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    if data.get("usuario") == USUARIO and data.get("senha") == SENHA:
        return jsonify({"success": True})
    return jsonify({"success": False})

if __name__ == "__main__":
    app.run(debug=True)
