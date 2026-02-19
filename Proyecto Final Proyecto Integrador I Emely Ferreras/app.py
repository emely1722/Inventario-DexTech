from flask_cors import CORS
from flask import Flask, request, jsonify
import sqlite3


app = Flask(__name__)
CORS(
    app,
    support_credentials=True,
    resources={r"/*": {"origins": "*"}},
)


def connect_db():
    return sqlite3.connect("inventario.db")


# funcion para  producto
@app.route("/agregar_producto", methods=["POST"])
def agregar_producto():
    datos = request.json
    if not datos or not all(k in datos for k in ["nombre", "precio", "cantidad"]):
        return jsonify({"error": "Datos invalidos"}), 400

    with connect_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO productos (nombre, precio, cantidad) VALUES (?, ?, ?)",
            (datos["nombre"], float(datos["precio"]), int(datos["cantidad"])),
        )
        conn.commit()
    return jsonify({"mensaje": "Producto agregado"})


@app.route("/agregar_venta", methods=["POST"])
def agregar_venta():
    datos = request.json
    if not datos or not all(
        k in datos for k in ["nombre", "precio", "cantidad", "fecha"]
    ):
        return jsonify({"error": "Datos invalidos"}), 400

    with connect_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT cantidad FROM productos WHERE nombre = ?",
            (datos["nombre"],),
        )
        producto = cursor.fetchone()

        if not producto:
            return jsonify({"error": "Producto no encontrado"}), 404

        stock_disponible = producto[0]
        if stock_disponible < datos["cantidad"]:
            return jsonify({"error": "Stock insuficiente"}), 400

        cursor.execute(
            """
            INSERT INTO ventas (nombre, precio, cantidad, fecha)
            VALUES (?, ?, ?, ?)
            """,
            (datos["nombre"], datos["precio"], datos["cantidad"], datos["fecha"]),
        )

        cursor.execute(
            "UPDATE productos SET cantidad = cantidad - ? WHERE nombre = ?",
            (datos["cantidad"], datos["nombre"]),
        )

        return jsonify({"mensaje": "Venta registrada"}), 201


@app.route("/obtener_ventas", methods=["GET"])
def obtener_ventas():
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("SELECT nombre, precio, cantidad, fecha FROM ventas")
    ventas = cursor.fetchall()
    conn.close()

    ventas_json = [
        {"nombre": v[0], "precio": v[1], "cantidad": v[2], "fecha": v[3]}
        for v in ventas
    ]
    return jsonify(ventas_json), 200


@app.route("/obtener_inventario", methods=["GET"])
def obtener_inventario():
    with connect_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id, nombre, precio, cantidad FROM productos")
        productos = [
            {"id": row[0], "nombre": row[1], "precio": row[2], "cantidad": row[3]}
            for row in cursor.fetchall()
        ]
    return jsonify(productos)


@app.route("/eliminar_producto", methods=["DELETE"])
def eliminar_producto():
    datos = request.json
    producto = datos.get("id")

    if not producto:
        return jsonify({"error": "Es necesario el ID del producto"}), 400

    with connect_db() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM productos WHERE id = ?", (producto,))
        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Producto no encontrado"}), 400
    return jsonify({"mensaje": "Producto eliminado exitosamente"})


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0")