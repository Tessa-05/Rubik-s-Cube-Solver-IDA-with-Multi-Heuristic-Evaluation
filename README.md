# 🧩 Rubik's Cube Solver — IDA* with Multi-Heuristic Evaluation

An AI-powered Rubik's Cube solver with a real-time 3D web interface. Scan your physical cube using a camera, input it manually, or use the virtual cube — then let the solver find the optimal solution using the **IDA\* algorithm** with multi-heuristic evaluation.

---

## ✨ Features

- 🎮 **Virtual Cube Mode** — Interact with a live 3D cube and scramble/solve it in your browser
- 📷 **Camera Scan Mode** — Scan your real Rubik's Cube using a webcam with CV-powered color detection
- ✏️ **Manual Input Mode** — Paint all 6 faces directly in the UI
- 🧠 **IDA\* Solver** — Intelligent solver with multi-heuristic search
- 📊 **Real-time Stats** — Move count, nodes explored, and solve time
- 🎉 **Solve Celebration** — Confetti animation on completion

---

## 📁 Project Structure

```
ai/
├── index.html         # Main web UI
├── style.css          # Dark-themed styles & animations
├── app.js             # Frontend application logic
├── cube.js            # 3D cube rendering & move engine
├── solver.js          # IDA* solver algorithm
├── worker.js          # Web Worker for non-blocking solving
└── vision_server.py   # Python Flask backend (camera + color detection)
```

---

## 🛠️ Prerequisites

Make sure you have the following installed:

- **Python 3.8+** — [Download](https://www.python.org/downloads/)
- **pip** — comes with Python
- A **webcam** (only needed for Camera Scan mode)

---

## 📦 Installation

### Step 1 — Install Python Dependencies

Open a terminal (PowerShell or CMD) and run:

```bash
pip install flask flask-cors opencv-python numpy
```

| Package        | Purpose                            |
|----------------|------------------------------------|
| `flask`        | Web server for the backend API     |
| `flask-cors`   | Allows browser to call the API     |
| `opencv-python`| Webcam access & image processing   |
| `numpy`        | Color analysis math                |

---

## 🚀 How to Run

### Step 1 — Start the Vision Server (Backend)

Navigate to the project folder and run:

```bash
cd "C:\Users\rajus\OneDrive\Desktop\ai"
python vision_server.py
```

You should see:
```
Starting Vision Server on http://127.0.0.1:5000
Press Ctrl+C to stop
```

### Step 2 — Open the App in Your Browser

Once the server is running, open your browser and go to:

```
http://127.0.0.1:5000
```

> ✅ The Flask server automatically serves `index.html` and all static files. No separate step needed!

---

## 🎮 Usage Guide

### Virtual Cube Mode (No camera needed)
1. Open `http://127.0.0.1:5000` in your browser
2. Click **🔀 Scramble** to scramble the cube
3. Click **🧠 Solve** to compute the solution
4. Use **▶ Play** to animate the solution step by step, or **⏭ Step** to go one move at a time
5. You can also manually apply moves using the move buttons (U, D, L, R, F, B and their inverses)

### Camera Scan Mode
1. Make sure `vision_server.py` is running
2. Click the **📷 Camera Scan** tab
3. Toggle between **Front Camera** (selfie/mirrored) or **Back Camera** using the toggle
4. Follow the on-screen instructions — hold each face of your cube up to the camera
5. Click **📸 Capture Face** after aligning each face
6. Repeat for all 6 faces (U → D → F → R → B → L)
7. Once all faces are scanned, click **🧠 Solve**

### Manual Input Mode
1. Click the **✏️ Manual Input** tab
2. Select a color from the palette
3. Click the sticker squares to paint each face
4. Use **◀ Prev / Next ▶** to switch between the 6 faces
5. Click **✨ Apply & Solve** when done

---

## 🔧 Troubleshooting

| Problem | Solution |
|---|---|
| Camera feed not showing | Make sure `vision_server.py` is running and visit `http://127.0.0.1:5000` |
| `ModuleNotFoundError` on startup | Run `pip install flask flask-cors opencv-python numpy` |
| Webcam not detected | Check that no other app is using the camera; try reconnecting it |
| Colors detected incorrectly | Use Camera Scan in good, even lighting; avoid shadows on the cube |
| Solver is slow | Complex scrambles (20 moves) may take a few seconds — this is normal |
| Port 5000 already in use | Stop any other Flask apps, or change `port=5000` in `vision_server.py` |

---

## ⚙️ Configuration

To change the server port, edit the last line of `vision_server.py`:

```python
app.run(host='127.0.0.1', port=5000)  # Change 5000 to any free port
```

Then update the API URL references in `app.js` to match.

---

## 🧠 Algorithm Details

The solver uses **IDA\*** (Iterative Deepening A*) search:

- Explores moves with increasing depth limits
- Uses multiple heuristics to prune the search space
- Runs in a **Web Worker** so the UI stays responsive while solving
- Statistics (moves, nodes, time) are displayed after each solve

---

## 📄 License

This project is for educational purposes. Feel free to use and modify it.
