import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import pool from './config.js'

const app = express()
const PORT = process.env.PORT || 5000

app.use(express.json())
app.use(cors())

app.get("/", (req, res) => {
    res.send("El Servidor despegó 🚀");
});

app.get('/posts', async (req, res) => {
    try {
    const { rows } = await pool.query('SELECT * FROM posts ORDER BY id DESC')
    res.json(rows)
    } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Error al obtener los posts' })
    }
})

app.post('/posts', async (req, res) => {
    try {
        const { titulo, img, descripcion } = req.body

        const consulta = `
        INSERT INTO posts (titulo, img, descripcion, likes)
        VALUES ($1, $2, $3, 0)
        RETURNING *
        `

        const values = [titulo, img, descripcion]

        const { rows } = await pool.query(consulta, values)
        res.status(201).json(rows[0])
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al crear el post' })
    }
})


// Segunda parte del desafio likeme
app.put('/posts/:id', async (req, res) => {
    const { id } = req.params

    try {
        const consulta = `
        UPDATE posts
        SET likes = likes + 1
        WHERE id = $1
        RETURNING *
        `
        const { rows } = await pool.query(consulta, [id])
        res.json(rows[0])
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al dar like' })
    }
})

app.delete('/posts/:id', async (req, res) => {
    const { id } = req.params

    try {
        await pool.query('DELETE FROM posts WHERE id = $1', [id])
        res.json({ message: 'Post eliminado correctamente' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al eliminar el post' })
    }
})









app.listen(PORT, () => {
    console.log(`Servidor levantado en http://localhost:${PORT}`);
});