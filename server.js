import express from 'express'
import dotenv from 'dotenv'
import { connectToDatabase, getDB } from './db/index.js'
import { ObjectId } from 'mongodb'

dotenv.config()
const host = process.env.HOST || 'http://127.0.0.1'
const port = process.env.PORT || 3333
const app = express()

app.use(express.json({ type: () => true }))

app.get('/', (req, res) => {
  res.send('Hello todo!')
})

app.post('/todos', async (req, res) => {
  try {
    const db = getDB()
    const text = req.body || {}

    if (!text.name) {
      return res.status(400).json({ message: 'Name is required!' })
    }
    const newText = await db.collection('todos').insertOne(text)
    res
      .status(200)
      .json({ message: 'Todo successfully created!', data: newText })
  } catch (error) {
    console.error('Create todo error:', error)
    res.status(500).json({ error: 'Failed to create todo' })
  }
})

app.get('/todos', async (req, res) => {
  try {
    const db = getDB()
    const todos = await db.collection('todos').find().toArray()
    res.status(200).json(todos)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch todos' })
  }
})

app.get('/todos/:id', async (req, res) => {
  try {
    const db = getDB()
    const todoId = req.params.id

    if (!ObjectId.isValid(todoId)) {
      return res.status(400).json({ message: 'Invalid todo ID!' })
    }

    const todo = await db
      .collection('todos')
      .findOne({ _id: new ObjectId(todoId) })

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' })
    }
    res.status(200).json({ status: 'success', todo })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch todo!' })
  }
})

app.put('/todos/:id', async (req, res) => {
  try {
    const db = getDB()
    const todoId = req.params.id
    const updateData = req.body

    if (!ObjectId.isValid(todoId)) {
      return res.status(400).json({ message: 'Invalid todo ID' })
    }

    const result = await db
      .collection('todos')
      .updateOne({ _id: new ObjectId(todoId) }, { $set: updateData })

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Todo not found' })
    }
    res.status(200).json({ message: 'Todo successfully updated' })
  } catch (error) {
    console.error('Update todo error:', error)
    res.status(500).json({ error: 'Failed to update todo!' })
  }
})

app.delete('/todos/:id', async (req, res) => {
  try {
    const db = getDB()
    const todoId = req.params.id

    if (!ObjectId.isValid(todoId)) {
      return res.status(400).json({ message: 'Invalid todo ID' })
    }

    const result = await db
      .collection('todos')
      .deleteOne({ _id: new ObjectId(todoId) })

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Todo not found' })
    }
    res.status(200).json({ message: 'Todo successfully deleted' })
  } catch (error) {
    console.error('Delete todo error:', error)
    res.status(500).json({ error: 'Failed to delete todo!' })
  }
})

// app.get('/users', async (req, res) => {
//   try {
//     const db = getDB()
//     const users = await db.collection('my_users').find().toArray()
//     res.status(200).json(users)
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to fetch users' })
//   }
// })

// app.get('/users/:id', async (req, res) => {
//   try {
//     const db = getDB()
//     const userId = req.params.id

//     if (!ObjectId.isValid(userId)) {
//       return res.status(400).json({ message: 'Invalid userId!' })
//     }

//     const user = await db
//       .collection('my_users')
//       .findOne({ _id: new ObjectId(userId) })

//     if (!user) {
//       return res.status(404).json({ message: 'User not found' })
//     }
//     res.status(200).json({ status: 'success', user })
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to fetch user!' })
//   }
// })

// app.put('/users/:id', async (req, res) => {
//   try {
//     const db = getDB()
//     const userId = req.params.id
//     const updateData = req.body

//     if (!ObjectId.isValid(userId)) {
//       return res.status(400).json({ message: 'Invalid user ID' })
//     }

//     const result = await db
//       .collection('my_users')
//       .updateOne({ _id: new ObjectId(userId) }, { $set: updateData })

//     if (result.matchedCount === 0) {
//       return res.status(404).json({ message: 'User not found' })
//     }
//     res.status(200).json({ message: 'User successfuly updated' })
//   } catch (error) {
//     console.error('Update user error:', error)
//     res.status(500).json({ error: 'Failed to update user!' })
//   }
// })

// app.delete('/users/:id', async (req, res) => {
//   try {
//     const db = getDB()
//     const userId = req.params.id

//     if (!ObjectId.isValid(userId)) {
//       return res.status(400).json({ message: 'Invalid user ID' })
//     }

//     const result = await db
//       .collection('my_users')
//       .deleteOne({ _id: new ObjectId(userId) })

//     if (result.matchedCount === 0) {
//       return res.status(404).json({ message: 'User not found' })
//     }
//     res.status(200).json({ message: 'User successfuly deleted' })
//   } catch (error) {
//     console.error('Update user error:', error)
//     res.status(500).json({ error: 'Failed to delete user!' })
//   }
// })

connectToDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running on ${host}:${port}`)
    })
  })
  .catch((err) => {
    console.error('Failed to start server to MongoDB', err)
  })
