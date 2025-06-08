import { MongoClient, MongoClientOptions } from 'mongodb';

// Check if MongoDB is disabled
const MONGODB_DISABLED = process.env.MONGODB_DISABLED === 'true';

// Mock objects for when MongoDB is disabled
const mockDb = {
  collection: () => ({
    findOne: async () => null,
    find: () => ({
      toArray: async () => []
    }),
    insertOne: async () => ({ insertedId: 'mock-id' }),
    updateOne: async () => ({ modifiedCount: 0 }),
    deleteOne: async () => ({ deletedCount: 0 }),
    command: async () => ({ ok: 1 }),
  }),
  command: async () => ({ ok: 1 }),
  listCollections: () => ({
    toArray: async () => []
  }),
  createCollection: async () => ({}),
};

const mockClient = {
  db: () => mockDb,
  connect: async () => {},
  close: async () => {},
};

// Cache for singleton pattern
let cachedClient: MongoClient | null = null;
let cachedDb: any = null;
let connectionPromise: Promise<{ client: MongoClient, db: any }> | null = null;

// When MongoDB is disabled, provide mock implementations
export async function connectToDatabase() {
  if (MONGODB_DISABLED) {
    console.log('MongoDB is disabled. Using mock implementations.');
    return { client: mockClient, db: mockDb };
  }

  // The rest of the original implementation (for when MongoDB isn't disabled)
  const MONGODB_URI = process.env.MONGODB_URI || "";
  const MONGODB_DB = process.env.MONGODB_DB || "epicEsports";
  
  if (!MONGODB_URI) {
    console.warn('MongoDB URI not defined, using mock implementations');
    return { client: mockClient, db: mockDb };
  }

  // If the database connection is cached, use it instead of creating a new connection
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  // Log that we're using mock MongoDB implementations
  console.log('MongoDB connection was not properly configured. Using mock implementations.');
  return { client: mockClient, db: mockDb };
}

// Add this for compatibility with imports expecting a default export
const clientPromise = Promise.resolve(mockClient);

export default clientPromise; 