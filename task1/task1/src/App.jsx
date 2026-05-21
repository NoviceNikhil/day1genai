import ChatGPTSearchBar from './components/ChatGPTSearchBar'
import { ProductSearchBar as GeminiSearchBar } from './components/GeminiSearchBar'
import GrokSearchBar from './components/GrokSearchBar'
import './App.css'

const chatGPTProducts = [
  { id: 1, name: 'Wireless Headphones', price: 79.99 },
  { id: 2, name: 'Smart Watch Pro', price: 249.99 },
  { id: 3, name: 'Laptop Backpack', price: 49.99 },
  { id: 4, name: 'Mechanical Keyboard', price: 129.99 },
  { id: 5, name: 'Stainless Steel Water Bottle', price: 24.99 },
  { id: 6, name: 'Noise Cancelling Earbuds', price: 129.99 },
  { id: 7, name: 'Ergonomic Office Chair', price: 399.99 },
]

function App() {
  return (
    <main className="comparison-page">
      <header className="comparison-header">
        <h1>Product Search Bar Responses</h1>
        <p>Grok, ChatGPT, and Gemini rendered together for comparison.</p>
      </header>

      <section className="comparison-grid">
        <article className="comparison-card">
          <h2>Grok</h2>
          <GrokSearchBar />
        </article>

        <article className="comparison-card">
          <h2>ChatGPT</h2>
          <ChatGPTSearchBar products={chatGPTProducts} />
        </article>

        <article className="comparison-card">
          <h2>Gemini</h2>
          <GeminiSearchBar />
        </article>
      </section>
    </main>
  )
}

export default App
