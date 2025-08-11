const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = process.env.MONGO_URI;
const express = require("express");

const app = express();


app.use(express.json());
app.use(cors());


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send({ messsage: "server listening.." });
});

async function run() {
  try {

    await client.connect();

    const userDb = client.db("GreenThumb").collection("user");
    const GardeningTipsDB = client.db("GreenThumb").collection("Tips");


    app.post("/user", async (req, res) => {
      try {
        const UserData = req.body;
        console.log(UserData);
        const isUserExits = await userDb.findOne({ email: UserData.email });
        if (isUserExits) {
          res.send(200).send({
            message: "user allready exists",
          });
          return;
        }

        console.log(UserData);
        console.log(isUserExits);

        const Result = await userDb.insertOne(UserData);
        console.log(Result);
        res.status(200).send({
          status: true,
          messsage: "user create Success!",
          data: Result,
        });
      } catch (error) {
        res.status(404).send({
          success: false,
          messsage: "User create Failed!",
          error: error,
        });
      }
    });

   
    app.get("/user", async (req, res) => {
      try {
        const userQuery = req.query;
        console.log(userQuery);
        let query = {};
        let limit = 0;
        if (userQuery.limit) {
          limit = Number(userQuery.limit);
        }

        if (userQuery.status) {
          query.status = userQuery.status;
        }

        const Result = await userDb.find(query).limit(limit).toArray();

        res.status(200).send({
          status: true,
          messsage: "user data retrive Success!",
          data: Result,
        });
      } catch (error) {
        res.status(404).send({
          success: false,
          messsage: "User data retrive Failed!",
        });
      }
    });


    app.post("/tips", async (req, res) => {
      try {
        const data = req.body;

        const Result = await GardeningTipsDB.insertOne(data);

        res.status(200).send({
          success: true,
          message: "Gardening tips create successfully!",
          data: Result,
        });
      } catch (error) {
        res.status(404).send({
          success: false,
          message: "Gardening tips create failed!",
        });
      }
    });


    app.get("/tips", async (req, res) => {
      try {
        const userQuery = req.query;
        let query = {};
        let limit = 0;
        if (userQuery.limit) {
          limit = Number(userQuery.limit);
        }

        if (userQuery.status) {
          query.availability = userQuery.status;
        }
        const Result = await GardeningTipsDB.find(query).limit(limit).toArray();

        res.status(200).send({
          success: true,
          message: "Gardening tips retrive successfully!",
          data: Result,
        });
      } catch (error) {
        res.status(404).send({
          success: false,
          message: "Gardening tips retrive failed!",
          error: error.message,
        });
      }
    });

   
    app.get("/tips/:id", async (req, res) => {
      try {
        const tipsId = req.params.id;

        const Result = await GardeningTipsDB.findOne({
          _id: new ObjectId(tipsId),
        });

        res.status(200).send({
          success: true,
          message: "Gardening tip retrive successfully!",
          data: Result,
        });
      } catch (error) {
        res.status(404).send({
          success: false,
          message: "Gardening tip retrive failed!",
        });
      }
    });

   
    app.patch("/tips/:id", async (req, res) => {
      try {
        const tipsid = req.params.id;
        console.log(tipsid);
        const updateData = req.body;
        console.log(updateData);
        const result = await GardeningTipsDB.updateOne(
          { _id: new ObjectId(tipsid) },
          { $set: updateData }
        );
        console.log(result);
        res.status(200).send({
          sucess: true,
          message: "tips update success!",
          data: result,
        });
      } catch (error) {
        res.status(400).send({
          sucess: false,
          message: "tips update failed!",
          error: error,
        });
      }
    });

    app.get("/mytips", async (req, res) => {
      try {
        const userEmail = req.query.email;

        const Result = await GardeningTipsDB.find({
          email: userEmail,
        }).toArray();

        res.status(200).send({
          success: true,
          message: "user tips data retrive success!",
          data: Result,
        });
      } catch (error) {
        res.status(400).send({
          success: false,
          message: "user tips data retrive failed!",
        });
      }
    });

 
    app.delete("/tips/:id", async (req, res) => {
      try {
        const tipID = req.params.id;

        const result = await GardeningTipsDB.deleteOne({
          _id: new ObjectId(tipID),
        });

        res.sendStatus(200).send({
          success: true,
          message: "tips delete successfully!",
        });
      } catch (error) {
        res.sendStatus(400).send({
          success: true,
          message: "tips delete failed!",
        });
      }
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
   
  }
}

app.listen(8000, () => {
  console.log("server listening..");
});

run().catch(console.dir);
