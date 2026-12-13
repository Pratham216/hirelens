import mongoose from "mongoose";

export const connect = async () => {
  const uri =
    process.env.MONGODB_URI ||
    "mongodb://docdbuser:docdbpass123@127.0.0.1:10260/hirelens?authSource=admin&directConnection=true";
  const options: mongoose.ConnectOptions = {
    maxPoolSize: 100,
    retryWrites: false,
  };
  // Only override TLS when DOCUMENTDB_SSL is set. Forcing tls:false breaks
  // mongodb+srv (Atlas), which needs TLS on by default.
  if (process.env.DOCUMENTDB_SSL !== undefined) {
    options.tls = process.env.DOCUMENTDB_SSL === "true";
    options.tlsCAFile = process.env.DOCUMENTDB_SSL_CA_PATH;
  }

  await mongoose.connect(uri, options);
};
