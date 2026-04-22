from pymongo import MongoClient
import certifi

MONGO_URI = "mongodb+srv://saidurga9877_db_user:Durga123@cluster1.xixuxtx.mongodb.net/?retryWrites=true&w=majority"

client = MongoClient(
    MONGO_URI,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=5000,
    connectTimeoutMS=10000,
    socketTimeoutMS=10000
)

# Test connection
try:
    client.admin.command("ping")
    print("✅ MongoDB connected")
except Exception as e:
    print("❌ MongoDB error:", e)

db = client["digital_queue"]

users = db["users"]
tokens = db["tokens"]
consultations = db["consultations"]
payments = db["payments"]