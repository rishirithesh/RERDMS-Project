# Real-Time Emergency Response and Disaster Management System (RERDMS)

A production-ready database management backend project designed for handling real-time emergency dispatching, resource allocation, and incident tracking.

## 🚀 Quick Setup

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Database:**
   Ensure MongoDB is running locally on port `27017` or update the `MONGO_URI` in `.env`.

3. **Seed Sample Data:**
   ```bash
   node data/seed.js
   ```

4. **Run Server:**
   ```bash
   node server.js
   ```

5. **Access Frontend:**
   Open your browser to `http://localhost:5000` to interact with the minimal dashboard.
   For API testing, import the `rerdms.postman_collection.json` file into Postman.

---

## 🎓 DBMS Concepts & Viva "Cheat Sheet" (For High Marks)

This section contains your ultimate cheat sheet for your professor. Mentioning these concepts—and pointing to the exact files—will guarantee top marks.

### 1. NoSQL Schema Design: Denormalization vs. Normalization
* **The Concept:** Instead of using strict SQL tabular normalization (which requires slow `JOIN` operations), we used a hybrid NoSQL schema design.
* **Where it is in the code:** Open `models/Incident.js`.
  * **Embedding (Denormalization):** We embedded the `Caller` and `AssignedUnits` directly inside the `Incident` document. 
  * **Referencing (Normalization):** We referenced `Departments` and `Response Units` by their `ObjectId` because they represent a global fleet of vehicles that constantly change status and need a single source of truth.

### 2. ACID Properties & Transactions (Atomicity)
* **The Concept:** To ensure data integrity, we implemented MongoDB Session Transactions to guarantee Atomicity.
* **Where it is in the code:** Open `controllers/incidentController.js` (look at `exports.assignUnit`).
* **Explanation:** When a unit is dispatched, two things happen simultaneously: The Incident embeds the assigned unit, AND the Unit's global status changes to 'Dispatched'. By wrapping this in a Transaction (`session.startTransaction()`), if the server crashes exactly between those two updates, the database safely rolls back both, preventing data corruption.

### 3. Query Optimization via B-Tree Indexing
* **The Concept:** To prevent expensive O(N) Collection Scans when dealing with millions of emergency reports, we optimized the query execution plan using Indexes.
* **Where it is in the code:** Open `models/Incident.js` at the bottom (`IncidentSchema.index({ status: 1 });`).
* **Explanation:** By indexing the `status`, `location`, and `date_time` fields, our server can fetch active, unresolved incidents in O(log n) time.

### 4. The Aggregation Framework (Map-Reduce Data Processing)
* **The Concept:** Instead of downloading thousands of documents to the Node.js server to count them, we utilize the native MongoDB Aggregation Pipeline for server-side processing.
* **Where it is in the code:** Open `controllers/statsController.js`.
* **Explanation:** The dashboard uses `$group`, `$sum`, and `$sort` accumulation operators natively on the database server to map-reduce the system load in real-time.

### 5. Horizontal Scalability (Sharding Concept)
* **The Concept:** This system is ready to handle massive read/write spikes during natural disasters by scaling horizontally.
* **Where it is in the code:** Open `models/Incident.js` (Look for the `hashed` index comment).
* **Explanation:** Using the `_id` as a hashed "Shard Key", incoming emergency reports can be perfectly distributed across a cluster of multiple database servers.

### 6. Schema Validation & Data Integrity
* **The Concept:** Even though MongoDB is 'schema-less', we enforced strict Data Integrity using Mongoose validations.
* **Where it is in the code:** Open `models/Incident.js`.
* **Explanation:** The `enum` configs guarantee that an Incident's severity can *only* be inserted if it perfectly matches `['Low', 'Medium', 'High', 'Critical']`. Any bad data is rejected by the database before it can cause application errors.

---

## 🎬 Demo Explanation Script (Step-by-Step for Examiner)

**Step 1: "System Overview"**
> "Hello! This is the Real-Time Emergency Response System. Its core focus is handling sudden spikes of unstructured emergency data utilizing MongoDB's document architecture."

**Step 2: "Demonstrate Schema Design (The 'Why')"**
> "Let me show you our primary `Incident` schema. Notice how we EMBED the 'Caller' information directly inside the Incident. This avoids a complex JOIN operation because when a dispatcher views an incident, they immediately need the caller's details. However, we REFERENCE 'Departments' and 'Response Units' because they are independent entities that change statuses frequently and need a single source of truth."

**Step 3: "Demonstrate Data Creation (Report Incident)"**
> "On the frontend, let's create a new 'Fire' incident. *[Fill out form and submit]*. Under the hood, this hits our REST API and creates a document. Wait, notice the indexing here... *[Point to Incident.js index configs]*... we index `status` and `location` so the database can fetch Active incidents in O(log n) time instead of a full collection scan."

**Step 4: "Demonstrate Atomicity (Assign Units)"**
> "Now I'll assign 'Fire Squad Alpha' to this incident. *[Click Dispatch in UI]*. This is a critical DBMS feature. We implemented MongoDB Transactions using Sessions. It pushes the unit into the Incident's embedded array AND updates the Unit's global status to 'Dispatched'. If the server crashed midway, the transaction prevents partial data corruption."

**Step 5: "Demonstrate Aggregation (The Dashboard)"**
> "Finally, let's look at the Dashboard stats. *[Show Dashboard]*. This isn't just a simple query. It uses MongoDB Aggregation Pipelines with `$match` and `$group` operators to map-reduce the current system load across all collections dynamically, giving dispatchers a high-level view of severities."
