const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { MongoClient, ObjectId } = require("mongodb");
const { createRemoteJWKSet, jwtVerify } = require("jose-cjs");
dotenv.config();
const port = process.env.PORT;

const app = express();

app.use(express.json());
app.use(cors());

// ROOT ROUTE
app.get("/", (req, res) => {
  res.send("the server is running good");
});

// jwt concept
const verifyToken = async (req, res, next) => {
  try {
    const headers = req.headers.authorization;
    if (!headers) {
      return res.status(401).json({ message: "Unauthorize" });
    }
    const token = headers?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Unauthorize" });
    }
    const JWKS = createRemoteJWKSet(
      new URL(`${process.env.CLIENT_URL}/api/auth/jwks`),
    );
    const { payload } = await jwtVerify(token, JWKS);
    if (!payload) {
      return res.status(403).json({ message: "Forbidden" });
    }
    console.log(headers, "   token  ", token, payload);

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

const run = async () => {
  // mongodb related documents
  const uri = process.env.MONGODB_URI;
  const client = new MongoClient(uri);

  try {
    // connect to mongodb
    // await client.connect();

    // database and collections
    const db = client.db("wanderlust");
    const destinationCollection = db.collection("destination");
    const bookingsCollection = db.collection("bookings");

    app.get("/destinations", verifyToken, async (req, res) => {
      const query = {};
      const result = await destinationCollection.find(query).toArray();
      res.send(result);
    });

    app.get("/destinations/:id", verifyToken, async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id),
      };
      const result = await destinationCollection.findOne(query);
      res.send(result);
    });

    app.patch("/destinations/:id", verifyToken, async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;

      const filter = {
        _id: new ObjectId(id),
      };
      const updatedDocument = {
        $set: updatedData,
      };
      const result = await destinationCollection.updateOne(
        filter,
        updatedDocument,
      );
      res.send(result);
    });

    app.post("/destinations", verifyToken, async (req, res) => {
      const destinationData = req.body;
      const result = await destinationCollection.insertOne(destinationData);
      res.send(result);
    });

    app.delete("/destinations/:id", verifyToken, async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id),
      };
      const result = await destinationCollection.deleteOne(query);
      res.send(result);
    });

    // bookings apis

    app.get("/bookings", verifyToken, async (req, res) => {
      const query = {};
      const result = await bookingsCollection.find(query).toArray();
      res.send(result);
    });
    app.get("/bookings/:userId", verifyToken, async (req, res) => {
      const id = req.params.userId;
      const query = {
        userId: id,
      };
      const result = await bookingsCollection.find(query).toArray();
      res.send(result);
    });

    app.post("/bookings", verifyToken, async (req, res) => {
      const booking = req.body;
      const result = await bookingsCollection.insertOne(booking);
      res.send(result);
    });

    app.delete("/bookings/:id", verifyToken, async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id),
      };
      const result = await bookingsCollection.deleteOne(query);
      res.send(result);
    });
  } catch (error) {
    console.dir(error);
  }
};
run();

// app.listen(port, () => {
//   console.log(`the server is running form port : ${port}`);
// });

module.exports = app
