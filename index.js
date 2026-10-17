// Trigger nodemon restart
const express = require("express");
const dontenv = require("dotenv");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const nodemailer = require("nodemailer");
dontenv.config();

const uri = process.env.MONGODB_URI;

const app = express();
const PORT = process.env.PORT;

const allowedOrigins = [
  process.env.CLIENT_URL,
  "https://ashiqur.me",
  "https://www.ashiqur.me",
].filter(Boolean);

app.use(
  cors({
    credentials: true,
    origin: allowedOrigins,
  }),
);
app.use(express.json({ limit: "50mb" }));

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // await client.connect();
    const db = client.db("ashiqur-portfolio");

    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Server is running fine!");
});

app.get("/api/personal-info", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const personalInfoCollection = db.collection("personalInfo");
    const info = (await personalInfoCollection.findOne({})) || {};
    res.send(info);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.post("/api/personal-info", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const personalInfoCollection = db.collection("personalInfo");
    const updateDoc = {
      $set: req.body,
    };
    const result = await personalInfoCollection.updateOne({}, updateDoc, {
      upsert: true,
    });
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.get("/api/resume", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const resumeCollection = db.collection("resume");
    const info = (await resumeCollection.findOne({})) || {};
    res.send(info);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.post("/api/resume", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const resumeCollection = db.collection("resume");
    const updateDoc = {
      $set: req.body,
    };
    const result = await resumeCollection.updateOne({}, updateDoc, {
      upsert: true,
    });
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.get("/api/skills", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const skillsCollection = db.collection("skills");
    const info = (await skillsCollection.findOne({})) || { data: [] };
    res.send(info.data || []);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.post("/api/skills", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const skillsCollection = db.collection("skills");
    const updateDoc = {
      $set: { data: req.body },
    };
    const result = await skillsCollection.updateOne({}, updateDoc, {
      upsert: true,
    });
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.get("/api/services", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const servicesCollection = db.collection("services");
    const result = await servicesCollection.findOne({});
    res.send(result?.data || []);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.post("/api/services", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const servicesCollection = db.collection("services");
    const updateDoc = {
      $set: { data: req.body },
    };
    const result = await servicesCollection.updateOne({}, updateDoc, {
      upsert: true,
    });
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.get("/api/projects", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const collection = db.collection("projects");
    const result = await collection.findOne({});
    res.send(result?.data || []);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.post("/api/projects", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const collection = db.collection("projects");
    const updateDoc = {
      $set: { data: req.body },
    };
    const result = await collection.updateOne({}, updateDoc, { upsert: true });
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Server error", error });
  }
});

app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res
        .status(400)
        .send({ message: "Name, email, and message are required." });
    }

    const db = client.db("ashiqur-portfolio");
    const messagesCollection = db.collection("messages");

    const newMessage = {
      name,
      email,
      subject: subject || "No Subject",
      message,
      createdAt: new Date(),
    };

    const result = await messagesCollection.insertOne(newMessage);

    // Send Email using Gmail + Nodemailer
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // Send to yourself
      replyTo: email, // Reply to the sender
      subject: `New Contact Form Submission from ${name} - ${subject || "No Subject"}`,
      text: `You have a new message from your portfolio contact form.\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\nMessage:\n${message}`,
    };

    await transporter.sendMail(mailOptions);

    res
      .status(200)
      .send({ success: true, message: "Message sent successfully!", result });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).send({ message: "Server error", error: error.message });
  }
});
app.get("/api/messages", async (req, res) => {
  try {
    const db = client.db("ashiqur-portfolio");
    const messagesCollection = db.collection("messages");
    const result = await messagesCollection
      .find()
      .sort({ createdAt: -1 })
      .toArray();
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Server error", error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
