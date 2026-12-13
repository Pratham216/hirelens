import mongoose from "mongoose";

export const connect = async () => {
  const uri =
    process.env.MONGODB_URI ||
    "mongodb://docdbuser:docdbpass123@127.0.0.1:10260/hirelens?authSource=admin&directConnection=true";
  const options: mongoose.ConnectOptions = {
    maxPoolSize: 100,
    tls: process.env.DOCUMENTDB_SSL === "true",
    tlsCAFile: process.env.DOCUMENTDB_SSL_CA_PATH,
    retryWrites: false,
  };

  await mongoose.connect(uri, options);
};
