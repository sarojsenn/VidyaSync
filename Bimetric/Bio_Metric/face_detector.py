import cv2
import numpy as np

class FaceDetector:
    def __init__(self):
        # Load the pre-trained face detection model (Haar Cascade)
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        
        # Use Haar Cascades only (more reliable and no external files needed)
        self.use_dnn = False
    
    def detect_faces_haar(self, frame):
        """
        Detect faces using Haar Cascades
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(30, 30)
        )
        return faces
    
    def detect_faces_dnn(self, frame):
        """
        Detect faces using DNN (more accurate but requires model files)
        """
        h, w = frame.shape[:2]
        blob = cv2.dnn.blobFromImage(frame, 1.0, (300, 300), [104, 117, 123])
        self.net.setInput(blob)
        detections = self.net.forward()
        
        faces = []
        for i in range(detections.shape[2]):
            confidence = detections[0, 0, i, 2]
            if confidence > 0.5:
                x1 = int(detections[0, 0, i, 3] * w)
                y1 = int(detections[0, 0, i, 4] * h)
                x2 = int(detections[0, 0, i, 5] * w)
                y2 = int(detections[0, 0, i, 6] * h)
                faces.append([x1, y1, x2-x1, y2-y1])
        
        return np.array(faces)
    
    def detect_faces(self, frame):
        """
        Main face detection method
        """
        if self.use_dnn:
            try:
                return self.detect_faces_dnn(frame)
            except:
                # Fallback to Haar if DNN fails
                return self.detect_faces_haar(frame)
        else:
            return self.detect_faces_haar(frame)
    
    def draw_faces(self, frame, faces):
        """
        Draw rectangles around detected faces
        """
        for (x, y, w, h) in faces:
            cv2.rectangle(frame, (x, y), (x+w, y+h), (255, 0, 0), 2)
        return frame

if __name__ == "__main__":
    # Test the face detector
    detector = FaceDetector()
    cap = cv2.VideoCapture(0)
    
    print("Press 'q' to quit")
    
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        
        faces = detector.detect_faces(frame)
        frame_with_faces = detector.draw_faces(frame, faces)
        
        cv2.imshow('Face Detection', frame_with_faces)
        
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break
    
    cap.release()
    cv2.destroyAllWindows()