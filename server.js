const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);
const multer = require("multer");
const fs = require("fs");

// Make sure the uploads folder exists
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// Serve your index.html file
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});
app.use("/uploads", express.static("uploads"));

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

io.on("connection", (socket) => {
  socket.on("joinRoom", ({ name, room }) => {
    socket.username = name;
    socket.room = room;
    socket.join(room);
  });

  socket.on("message", (msg) => {
    io.to(socket.room).emit("message", {
      name: socket.username,
      text: msg
    });
  });

  socket.on("audio", (audio) => {
    io.to(socket.room).emit("audio", {
      name: socket.username,
      audio: audio
    });
  });
});

app.post("/upload", upload.single("image"), (req, res) => {
  const fileUrl = "/uploads/" + req.file.filename;
  io.emit("image", { url: fileUrl });
  res.send("ok");
});

// The magic port line is included here!
http.listen(process.env.PORT || 3000, () => {
  console.log("Aixain Chat Running");
});
