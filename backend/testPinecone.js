
import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const testPinecone = async () => {
    try {
        const pc = new Pinecone({
            apiKey: process.env.PINECONE_API_KEY,
        });

        console.log("Checking Pinecone connection...");

        const result = await pc.indexes.list();

        console.log(
            "Available Pinecone Indexes:",
            JSON.stringify(result, null, 2)
        );

        const indexName = process.env.PINECONE_INDEX;

        console.log("Expected Index Name:", indexName);

        const index = await pc.indexes.describe(indexName);

        console.log("Index Found Successfully!");
        console.log("Index Name:", index.name);
        console.log("Index Host:", index.host);
        console.log("Index Status:", index.status);

        const stats = await pc
            .index({ name: indexName })
            .describeIndexStats();

        console.log("Index Dimension:", stats.dimension);

    } catch (error) {
        console.error("Pinecone Test Failed:", error.message);
    }
};

testPinecone();
