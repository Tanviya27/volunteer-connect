
import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import "dotenv/config";
import mongoose from "mongoose";
import Opportunity from "./Opportunity";
import { seedOpportunities } from "../src/lib/data";

async function seedDatabase() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const operations = seedOpportunities.map((item) => ({
      updateOne: {
        filter: { id: item.id },
        update: { $set: item },
        upsert: true,
      },
    }));

    const result = await Opportunity.bulkWrite(operations);

    console.log("Demo opportunities added successfully!");
    console.log("Inserted:", result.upsertedCount);
    console.log("Updated:", result.modifiedCount);

    const total = await Opportunity.countDocuments();
    console.log("Total opportunities in MongoDB:", total);
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
