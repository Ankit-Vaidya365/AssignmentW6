export default function About() {
  return (
    <main className="page">
      <h1>About Weather_Ankit</h1>
      <p>
        Weather_Ankit is a client side weather app for cities in Nepal. It shows the
        current conditions and an hourly strip covering the past 12 hours and the
        next 24 hours.
      </p>
      <h2>Build stack</h2>
      <ul>
        <li>React with Vite</li>
        <li>React Router (react-router-dom) for client-side routing</li>
        <li>Open-Meteo REST API through the openmeteo package</li>
        <li>Browser Local Storage to remember the temperature unit and theme</li>
        <li>Plain CSS with light and dark themes</li>
      </ul>
    </main>
  );
}