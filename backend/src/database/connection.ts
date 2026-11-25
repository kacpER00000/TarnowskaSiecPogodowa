import mongoose from "mongoose";
import {dbConfig} from "../config/database.config.js";

export const connectToDb = async (): Promise<void> => {
    try{
        mongoose.connection.on("connected", () => {
                console.log("Succesfully connected to MongoDB")
                console.log("Db: ",mongoose.connection.name)
            }
        );
        mongoose.connection.on("error", (err) =>
            console.log("Error during connection with MongoDB:",err)
        );
        mongoose.connection.on("disconnected", () =>
            console.log("Disconnected from MongoDB")
        );

        await mongoose.connect(dbConfig.uri, dbConfig.options);
    } catch (err){
        console.log("Cannot establish connection with MongoDB:",err);
        process.exit(-1);
    }
};