const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const users = require("./data/users.json");
const diaries = require("./data/diaries.json");
const favoritesPath = path.join(__dirname, "data/favorites.json");

const PORT = process.env.PORT || 3000;

/* helpers */
function readFavorites() {
  return JSON.parse(fs.readFileSync(favoritesPath, "utf8"));
}

function saveFavorites(data) {
  fs.writeFileSync(favoritesPath, JSON.stringify(data, null, 2));
}

/* ================= AUTH ================= */

app.post("/api/users/signin", (req, res) => {
  const { userEmailAddress, userPassword } = req.body;

  const user = users.find(
    u => u.email === userEmailAddress && u.password === userPassword
  );

  if (!user) {
    return res.status(401).json({
      msg: "Invalid email or password"
    });
  }

  res.json({
    msg: "Sign in successful",
    data: {
      auth_token: user.token
    }
  });
});

/* ================= DIARY ================= */

app.get("/api/diary", (req, res) => {
  res.json({
    msg: "Success",
    data: diaries
  });
});

/* ================= FAVORITES ================= */

app.put("/api/diary/collection", (req, res) => {
  const token = req.headers["auth_token"];
  const { diary_id } = req.body;

  if (!token) {
    return res.status(401).json({ msg: "Unauthorized" });
  }

  const allFavorites = readFavorites();
  if (!allFavorites[token]) {
    allFavorites[token] = [];
  }

  const now = new Date().toISOString().replace("T", " ").slice(0, 19);

  allFavorites[token].unshift({
    diary_id,
    favorite_datetime: now
  });

  saveFavorites(allFavorites);

  res.json({
    msg: "Success",
    data: {
      diary_id,
      favorite_datetime: now
    }
  });
});

app.get("/api/diary/collection", (req, res) => {
  const token = req.headers["auth_token"];
  if (!token) {
    return res.status(401).json({ msg: "Unauthorized" });
  }

  const allFavorites = readFavorites();

  res.json({
    msg: "Success",
    data: allFavorites[token] || []
  });
});

/* ================= RESOURCES ================= */

app.get("/api/user-agreement", (req, res) => {
  res.send(`
    <html>
      <head>
        <style>
          body { font-family: Arial; padding: 20px; }
        </style>
      </head>
      <body>
        <h1>User Agreement</h1>
        <p>This is a demo user agreement.</p>
        <button onclick="window.close()">Close</button>
      </body>
    </html>
  `);
});

app.get("/api/*", (req, res) => {
  const resourcePath = req.params[0];
  const fullPath = path.join(__dirname, resourcePath);

  if (!fs.existsSync(fullPath)) {
    return res.status(404).send("Not found");
  }

  res.sendFile(fullPath);
});

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});
