import mongoose from 'mongoose';
import dns from 'dns';
import { promisify } from 'util';

const resolveSrv = promisify(dns.resolveSrv);

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-booking';
    
    // Connection options
    const connectionOptions = {
      serverSelectionTimeoutMS: 30000, // 30 seconds
      socketTimeoutMS: 45000, // 45 seconds
      connectTimeoutMS: 30000, // 30 seconds
      family: 4, // Use IPv4, skip trying IPv6
      retryWrites: true,
      w: 'majority' as const,
      maxPoolSize: 10,
      minPoolSize: 2,
      directConnection: false, // Allow replica set connections
    };
    
    console.log('Connecting to MongoDB Atlas...');
    console.log('Using MongoDB URI:', mongoURI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@')); // Log with masked password
    
    // For SRV URIs, try DNS resolution first with custom DNS servers
    if (mongoURI.includes('mongodb+srv://')) {
      console.log('🔍 Attempting DNS resolution with multiple DNS servers...');
      
      // Try multiple DNS servers
      const dnsServers = [
        ['8.8.8.8', '8.8.4.4'], // Google DNS
        ['1.1.1.1', '1.0.0.1'], // Cloudflare DNS
        ['208.67.222.222', '208.67.220.220'], // OpenDNS
      ];
      
      let srvResolved = false;
      
      for (const servers of dnsServers) {
        try {
          dns.setServers(servers);
          console.log(`Trying DNS servers: ${servers.join(', ')}`);
          
          // Try to resolve the SRV record
          const srvRecord = '_mongodb._tcp.opencodecopilot1.lauuxe0.mongodb.net';
          await resolveSrv(srvRecord);
          console.log('✅ DNS resolution successful');
          srvResolved = true;
          break;
        } catch (dnsError: any) {
          console.log(`❌ DNS failed with ${servers[0]}: ${dnsError.message}`);
        }
      }
      
      // Try SRV connection if DNS resolved
      if (srvResolved) {
        try {
          await mongoose.connect(mongoURI, connectionOptions);
          console.log('✅ MongoDB Connected Successfully (SRV)');
          console.log(`Database: ${mongoose.connection.name}`);
          return;
        } catch (srvError: any) {
          console.error('❌ SRV connection failed despite DNS resolution:', srvError.message);
        }
      }
      
      // Fallback to direct connection
      console.log('🔄 Attempting direct connection fallback...');
      
      // Convert SRV URI to direct connection URI
      const directURI = mongoURI
        .replace('mongodb+srv://', 'mongodb://')
        .replace('@opencodecopilot1.lauuxe0.mongodb.net/', '@ac-1w6j31v-shard-00-00.lauuxe0.mongodb.net:27017,ac-1w6j31v-shard-00-01.lauuxe0.mongodb.net:27017,ac-1w6j31v-shard-00-02.lauuxe0.mongodb.net:27017/')
        .replace('?retryWrites=true&w=majority&appName=opencodecopilot1', '?ssl=true&replicaSet=atlas-4ys4gv-shard-0&authSource=admin&retryWrites=true&w=majority');
      
      console.log('Using direct connection:', directURI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@'));
      
      try {
        await mongoose.connect(directURI, connectionOptions);
        console.log('✅ MongoDB Connected Successfully (Direct)');
        console.log(`Database: ${mongoose.connection.name}`);
        return;
      } catch (directError: any) {
        console.error('❌ Direct connection also failed:', directError.message);
        throw directError;
      }
    } else {
      // Regular mongodb:// URI
      await mongoose.connect(mongoURI, connectionOptions);
      console.log('✅ MongoDB Connected Successfully');
      console.log(`Database: ${mongoose.connection.name}`);
    }
  } catch (error: any) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.log('⚠️  Starting server without database connection...');
    console.log('Please check:');
    console.log('1. MongoDB Atlas IP whitelist (allow 0.0.0.0/0)');
    console.log('2. Database user credentials are correct');
    console.log('3. Network connectivity to MongoDB Atlas');
    console.log('4. Windows Firewall settings');
    console.log('5. Antivirus/Security software blocking connections');
    // Don't exit - allow server to start even if DB connection fails
  }
};

// Handle MongoDB connection events
mongoose.connection.on('disconnected', () => {
  console.log('MongoDB Disconnected');
});

mongoose.connection.on('error', (error) => {
  console.error('MongoDB Error:', error);
});

export default connectDB;
