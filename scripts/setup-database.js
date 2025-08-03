const { Pool } = require("pg")
import dotenv from 'dotenv'
dotenv.config()

const pool = new Pool({
  user: process.env.POSTGRES_USER || "shekhar",
  password: process.env.POSTGRES_PASSWORD || "",
  host: process.env.POSTGRES_HOST || "localhost",
  port: Number(process.env.POSTGRES_PORT) || 5432,
  database: process.env.POSTGRES_DATABASE || "tourism_db",
})

async function setupDatabase() {
  const client = await pool.connect()

  try {
    console.log("🚀 Setting up Tourism Management System database...")

    // Drop existing tables if they exist (for clean setup)
    console.log("📝 Dropping existing tables...")
    await client.query("DROP TABLE IF EXISTS bookings CASCADE")
    await client.query("DROP TABLE IF EXISTS destinations CASCADE")
    await client.query("DROP TABLE IF EXISTS users CASCADE")

    // Create tables
    console.log("📋 Creating tables...")

    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'visitor',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Destinations table
    await client.query(`
      CREATE TABLE IF NOT EXISTS destinations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        duration VARCHAR(100),
        location VARCHAR(255),
        image_url TEXT,
        features TEXT[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Bookings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        destination_id INTEGER REFERENCES destinations(id),
        customer_name VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(50),
        travel_date DATE NOT NULL,
        guests INTEGER DEFAULT 1,
        total_amount DECIMAL(10,2) NOT NULL,
        payment_status VARCHAR(50) DEFAULT 'pending',
        payment_method VARCHAR(50),
        payment_id VARCHAR(255),
        status VARCHAR(50) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    console.log("✅ Tables created successfully!")

    // Insert sample data
    console.log("📝 Inserting sample data...")

    // Insert admin user
    await client.query(`
      INSERT INTO users (name, email, password, role) 
      VALUES ('Admin User', 'admin@tourism.com', 'admin123', 'admin')
      ON CONFLICT (email) DO NOTHING
    `)

    // Insert visitor user
    await client.query(`
      INSERT INTO users (name, email, password, role) 
      VALUES ('John Visitor', 'visitor@example.com', 'visitor123', 'visitor')
      ON CONFLICT (email) DO NOTHING
    `)

    // Insert sample destinations
    const destinations = [
      {
        name: "Everest Base Camp Trek",
        description:
          "Experience the ultimate adventure with a trek to the base camp of the world's highest mountain. This challenging journey takes you through stunning Himalayan landscapes, traditional Sherpa villages, and offers breathtaking views of Mount Everest.",
        price: 1500.0,
        duration: "14 days",
        location: "Khumbu Region, Nepal",
        image_url: "/placeholder.svg?height=400&width=600",
        features: ["Professional Guide", "Accommodation", "Meals Included", "Permits", "Porter Service"],
      },
      {
        name: "Annapurna Circuit Trek",
        description:
          "One of Nepal's most popular trekking routes, the Annapurna Circuit offers diverse landscapes, from subtropical forests to high alpine terrain. Cross the challenging Thorong La Pass and experience the rich culture of the Himalayas.",
        price: 1200.0,
        duration: "12 days",
        location: "Annapurna Region, Nepal",
        image_url: "/placeholder.svg?height=400&width=600",
        features: [
          "Experienced Guide",
          "Tea House Accommodation",
          "All Meals",
          "TIMS & ACAP Permits",
          "Transportation",
        ],
      },
      {
        name: "Kathmandu Valley Cultural Tour",
        description:
          "Explore the rich cultural heritage of Nepal's capital valley. Visit ancient temples, UNESCO World Heritage sites, and experience the vibrant local culture in Kathmandu, Patan, and Bhaktapur.",
        price: 300.0,
        duration: "3 days",
        location: "Kathmandu Valley, Nepal",
        image_url: "/placeholder.svg?height=400&width=600",
        features: ["Cultural Guide", "Hotel Accommodation", "Entrance Fees", "Transportation", "Traditional Lunch"],
      },
      {
        name: "Pokhara Lake Adventure",
        description:
          "Discover the natural beauty of Pokhara, Nepal's adventure capital. Enjoy boating on Phewa Lake, visit the World Peace Pagoda, and experience paragliding with stunning mountain views.",
        price: 450.0,
        duration: "4 days",
        location: "Pokhara, Nepal",
        image_url: "/placeholder.svg?height=400&width=600",
        features: ["Lake Activities", "Mountain Views", "Adventure Sports", "Comfortable Hotels", "Local Cuisine"],
      },
      {
        name: "Chitwan National Park Safari",
        description:
          "Experience Nepal's wildlife in one of Asia's premier national parks. Spot rhinos, tigers, elephants, and exotic birds in their natural habitat through jungle safaris and canoe rides.",
        price: 600.0,
        duration: "3 days",
        location: "Chitwan, Nepal",
        image_url: "/placeholder.svg?height=400&width=600",
        features: ["Wildlife Safari", "Jungle Lodge", "All Meals", "Canoe Ride", "Cultural Program"],
      },
      {
        name: "Langtang Valley Trek",
        description:
          "Trek through the beautiful Langtang Valley, known as the 'Valley of Glaciers.' Experience stunning mountain views, visit traditional Tamang villages, and explore the rich biodiversity of Langtang National Park.",
        price: 800.0,
        duration: "8 days",
        location: "Langtang Region, Nepal",
        image_url: "/placeholder.svg?height=400&width=600",
        features: [
          "Mountain Guide",
          "Lodge Accommodation",
          "All Meals",
          "National Park Permits",
          "Cultural Experience",
        ],
      },
    ]

    for (const dest of destinations) {
      await client.query(
        `
        INSERT INTO destinations (name, description, price, duration, location, image_url, features)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT DO NOTHING
      `,
        [dest.name, dest.description, dest.price, dest.duration, dest.location, dest.image_url, dest.features],
      )
    }

    console.log("✅ Sample data inserted successfully!")
    console.log("🎉 Database setup completed!")
    console.log("")
    console.log("📋 Summary:")
    console.log("- Users table created with admin and visitor accounts")
    console.log("- Destinations table created with 6 sample destinations")
    console.log("- Bookings table created for reservation management")
    console.log("")
    console.log("🔑 Login Credentials:")
    console.log("Admin: admin@tourism.com / admin123")
    console.log("Visitor: visitor@example.com / visitor123")
    console.log("")
    console.log("🚀 Start your app with: npm run dev")
  } catch (error) {
    console.error("❌ Error setting up database:", error)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

setupDatabase()
  .then(() => {
    console.log("Database setup complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Database setup failed:", err);
    process.exit(1);
  });
