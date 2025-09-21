# Face Recognition System

A real-time face recognition system using OpenCV and face_recognition library that can detect and identify people through your camera.

## Features

- **Real-time face detection and recognition**
- **Add people to database from camera or image files**
- **Persistent face encodings storage**
- **Live camera feed with face detection**
- **Screenshot capture functionality**
- **Statistics tracking**
- **Easy-to-use training interface**

## Installation

### Prerequisites

- Python 3.7 or higher
- Webcam/Camera connected to your computer
- Windows/Mac/Linux operating system

### Step 1: Install Dependencies

```bash
pip install -r requirements.txt
```

**Note**: Installing `dlib` and `face_recognition` might take some time and may require:

- **Windows**: Microsoft Visual C++ 14.0 or greater
- **Mac**: Xcode command line tools
- **Linux**: cmake and build tools

If you encounter issues, try:

```bash
pip install cmake
pip install dlib
pip install face-recognition
```

### Step 2: Verify Installation

Test that OpenCV can access your camera:

```bash
python face_detector.py
```

## Usage

### 1. Train the System (Add People)

Before using face recognition, you need to add people to the database:

```bash
python train_faces.py
```

This will open a menu where you can:

- Add people by capturing their face from camera
- Add people from existing image files
- List known people
- Remove people from database

**Tips for better recognition:**

- Ensure good lighting when capturing faces
- Look directly at the camera
- Capture from slightly different angles if needed
- Avoid sunglasses or face coverings

### 2. Run Face Recognition

Start the real-time face recognition system:

```bash
python main.py
```

**Controls while running:**

- `Q` or `ESC` - Quit the application
- `S` - Save screenshot
- `R` - Reset statistics
- `H` - Toggle help display

## File Structure

```
Bio_Metric/
├── main.py                 # Main application
├── train_faces.py         # Training interface
├── face_recognizer.py     # Face recognition logic
├── face_detector.py       # Face detection logic
├── requirements.txt       # Python dependencies
├── README.md             # Documentation
├── face_encodings.pkl    # Stored face data (created automatically)
└── screenshots/          # Screenshots folder (created automatically)
```

## How It Works

1. **Face Detection**: Uses OpenCV's Haar Cascades to detect faces in video frames
2. **Face Encoding**: Converts detected faces into numerical encodings using face_recognition library
3. **Face Matching**: Compares new face encodings with stored encodings to identify people
4. **Real-time Processing**: Processes camera feed in real-time with overlay information

## Configuration

### Camera Settings

The system uses your default camera (index 0). To use a different camera, modify the `camera_index` parameter in `main.py`:

```python
app.start_camera(camera_index=1)  # Use camera 1 instead of 0
```

### Recognition Sensitivity

Adjust recognition sensitivity in `face_recognizer.py`:

```python
# Lower values = more strict recognition (less false positives)
# Higher values = more lenient recognition (may recognize wrong people)
if matches[best_match_index] and face_distances[best_match_index] < 0.6:  # Default: 0.6
```

### Video Resolution

Modify resolution in `main.py` for better performance:

```python
self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)   # Higher resolution
self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
```

## Troubleshooting

### Common Issues

1. **Camera not working**

   - Check if camera is connected and not used by other applications
   - Try different camera indices (0, 1, 2...)
   - On Linux, ensure user has camera permissions

2. **Poor recognition accuracy**

   - Ensure good lighting when training and using
   - Add multiple images per person from different angles
   - Adjust recognition threshold (face_distances)

3. **Installation issues**

   - Install Visual C++ Build Tools (Windows)
   - Install cmake: `pip install cmake`
   - Use conda instead of pip: `conda install -c conda-forge dlib`

4. **Performance issues**
   - Lower camera resolution
   - Reduce frame rate
   - Process every nth frame instead of all frames

### Error Messages

- **"Could not open camera"**: Check camera connection and permissions
- **"No face found"**: Improve lighting or face positioning
- **"Import face_recognition could not be resolved"**: Install face_recognition library

## Performance Tips

- **Better lighting** improves detection and recognition accuracy
- **Avoid moving too fast** - face detection works best on stable images
- **Clean camera lens** for clearer image quality
- **Close other camera applications** to free up camera resources

## Security Notes

- Face encodings are stored locally in `face_encodings.pkl`
- No data is sent to external servers
- Delete `face_encodings.pkl` to remove all stored face data
- Screenshots are saved locally in the `screenshots/` folder

## System Requirements

- **RAM**: Minimum 4GB (8GB recommended)
- **CPU**: Multi-core processor recommended
- **Camera**: Any USB camera or built-in webcam
- **Storage**: ~100MB for dependencies, minimal for face data

## Contributing

Feel free to improve this system by:

- Adding more face detection algorithms
- Implementing database storage instead of pickle files
- Adding web interface
- Improving performance optimizations
- Adding more recognition metrics

## License

This project is for educational and personal use. Please respect privacy and obtain consent before capturing and storing face data of others.
