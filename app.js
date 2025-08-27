import express from 'express'
import mongoose from 'mongoose'

const app = express();
app.use(express.json());

// --- Establish connection to MongoDB and task schema ---
mongoose.connect('mongodb+srv://giladnachman:<password>@cluster0686.xfinu.mongodb.net/myFirstDatabase?retryWrites=true&w=majority')

const todoSchema = new mongoose.Schema({
    name: String,
    completed: Boolean
})

const Todo = mongoose.model('Todo', todoSchema)

// --- CRUD functionality ---
app.get('/', async (req, res) => {
    try {
        const todos = await Todo.find({}, { _id: 0 });
        if (todos.length > 0) {
            return res.status(200).json(todos);
        } else {
            return res.status(404).json({ success: false, error: "The database is empty" });
        }
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
})

app.get('/retrieve_task/:name', async (req, res) => {
    try {
        const todo = await Todo.findOne({ name: req.params.name }, { _id: 0 });
        if (todo) {
            return res.status(200).json(todo);
        } else {
            return res.status(404).json({ success: false, error: "Todo not found" });
        }
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
})

app.delete('/delete_task/:name', async (req, res) => {
    try {
        const deleted = await Todo.findOneAndDelete({ name: req.params.name });
        if (deleted) {
            return res.status(200).json({ success: true, message: "Todo deleted successfully" });
        } else {
            return res.status(404).json({ success: false, error: "Todo not found" });
        }
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
})

app.put('/update_task/:name', async (req, res) => {
    try {
        const todo = await Todo.findOne({ name: req.params.name });
        if (todo) {
            todo.completed = !todo.completed;
            await todo.save();
            return res.status(200).json({ success: true, message: "Todo updated successfully" });
        } else {
            return res.status(404).json({ success: false, error: "Todo not found" });
        }
    }
    catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
})

app.post("/add_task", async (req, res) => {
    try {
        const todo = req.body;
        if (!todo) {
            return res.status(400).json({ success: false, error: "No data provided" });
        }
        if ("name" in todo && todo.name) {
            // --- Creates a new document ---
            const newTodo = new Todo({
                name: todo.name,
                completed: false
            });
            await newTodo.save();

            return res.status(201).json({
                success: true,
                message: "Todo successfully added",
                name: todo.name
            });
        } else {
            return res.status(400).json({ success: false, error: "Missing or empty 'name' field" });
        }
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(3000)

