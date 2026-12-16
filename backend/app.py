"""
app.py - REST API Server for DevOps Practice Lab

Provides CRUD endpoints for tasks, statistical summaries,
and health-check monitoring for DevOps/Kubernetes readiness.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import datetime
from database import get_db_connection, init_db

app = Flask(__name__)
# Enable Cross-Origin Resource Sharing (CORS) so frontend can communicate smoothly
CORS(app)

# Ensure database tables exist at startup
init_db()


# -----------------------------------------------------------------------------
# Health Check Endpoint (Essential for DevOps, Docker, K8s liveness probes)
# -----------------------------------------------------------------------------
@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint to verify backend and database status."""
    db_status = "unhealthy"
    try:
        conn = get_db_connection()
        conn.execute("SELECT 1")
        conn.close()
        db_status = "healthy"
    except Exception as e:
        db_status = f"error: {str(e)}"

    overall_status = "healthy" if db_status == "healthy" else "degraded"

    return jsonify(
        {
            "status": overall_status,
            "database": db_status,
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
            "version": "1.0.0",
        }
    ), (200 if overall_status == "healthy" else 503)


# -----------------------------------------------------------------------------
# Statistics Endpoint
# -----------------------------------------------------------------------------
@app.route("/api/stats", methods=["GET"])
def get_stats():
    """Return task statistics: total, completed, and pending counts."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT COUNT(*) AS total FROM tasks")
        total = cursor.fetchone()["total"]

        cursor.execute(
            "SELECT COUNT(*) AS completed FROM tasks WHERE status = 'completed'"
        )
        completed = cursor.fetchone()["completed"]

        cursor.execute(
            "SELECT COUNT(*) AS pending FROM tasks WHERE status = 'pending'"
        )
        pending = cursor.fetchone()["pending"]

        conn.close()

        return jsonify(
            {
                "success": True,
                "data": {
                    "total": total,
                    "completed": completed,
                    "pending": pending,
                },
            }
        ), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# -----------------------------------------------------------------------------
# Tasks CRUD Endpoints
# -----------------------------------------------------------------------------
@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    """Fetch all tasks sorted by creation date (newest first)."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, title, description, status, created_at FROM tasks ORDER BY id DESC"
        )
        rows = cursor.fetchall()
        conn.close()

        tasks = [dict(row) for row in rows]
        return jsonify({"success": True, "data": tasks}), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/tasks", methods=["POST"])
def create_task():
    """Create a new task."""
    try:
        data = request.get_json() or {}
        title = data.get("title", "").strip()
        description = data.get("description", "").strip()

        if not title:
            return jsonify(
                {"success": False, "error": "Task title is required."}
            ), 400

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO tasks (title, description, status) VALUES (?, ?, 'pending')",
            (title, description),
        )
        task_id = cursor.lastrowid
        conn.commit()

        cursor.execute(
            "SELECT id, title, description, status, created_at FROM tasks WHERE id = ?",
            (task_id,),
        )
        new_task = dict(cursor.fetchone())
        conn.close()

        return jsonify(
            {
                "success": True,
                "message": "Task created successfully",
                "data": new_task,
            }
        ), 201
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/tasks/<int:task_id>/complete", methods=["PATCH"])
def toggle_task_status(task_id):
    """Toggle or mark task status as completed/pending."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT status FROM tasks WHERE id = ?", (task_id,))
        task = cursor.fetchone()

        if not task:
            conn.close()
            return jsonify({"success": False, "error": "Task not found"}), 404

        current_status = task["status"]
        new_status = "pending" if current_status == "completed" else "completed"

        cursor.execute(
            "UPDATE tasks SET status = ? WHERE id = ?", (new_status, task_id)
        )
        conn.commit()

        cursor.execute(
            "SELECT id, title, description, status, created_at FROM tasks WHERE id = ?",
            (task_id,),
        )
        updated_task = dict(cursor.fetchone())
        conn.close()

        return jsonify(
            {
                "success": True,
                "message": f"Task marked as {new_status}",
                "data": updated_task,
            }
        ), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    """Delete a task by ID."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM tasks WHERE id = ?", (task_id,))
        task = cursor.fetchone()

        if not task:
            conn.close()
            return jsonify({"success": False, "error": "Task not found"}), 404

        cursor.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        conn.commit()
        conn.close()

        return jsonify(
            {"success": True, "message": "Task deleted successfully"}
        ), 200
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":
    # Host on 0.0.0.0 and port 5000 for standard local and future containerized testing
    app.run(host="0.0.0.0", port=5000, debug=True)

