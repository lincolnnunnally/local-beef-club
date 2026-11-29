import Link from "next/link";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <p className="eyebrow">Local Beef Club · South Georgia</p>
        <h1>Better beef starts closer to home.</h1>
        <p className="lede">Discover a different way to buy beef. Meet local ranchers, learn where your food comes from, and find purchasing options that fit your family and budget.</p>
        <p>We are preparing our first local purchasing groups. Suppliers, prices and pickup dates are not yet confirmed. No purchases or deposits are being accepted through this launch page.</p>
        <Link className="btn" href="/sell">I'm a farmer or rancher</Link>
      </section>
      <section className="section">
        <h2>Buy beef the way that works for you</h2>
        <div className="grid">
          {[
            ["Everyday essentials","Ground beef for weeknight meals."],
            ["Family favorites","Mixed boxes of steaks, roasts and ground beef."],
            ["Steak lovers","Cuts for grilling and special occasions."],
            ["Fill your freezer","Larger packages for families with freezer space."]
          ].map(([name, description]) => <article className="card" key={name}><h3>{name}</h3><p>{description}</p></article>)}
        </div>
      </section>
      <section className="section">
        <h2>Discover farm-direct beef</h2>
        <div className="grid">
          <article className="card"><h3>Know your source</h3><p>Ask about the farm, feeding practices, inspection and processing. Local origin alone does not guarantee quality.</p></article>
          <article className="card"><h3>Compare real prices</h3><p>Divide the total price, including processing and delivery, by the pounds of packaged beef you receive. Compare equivalent cuts rather than hanging weight.</p></article>
          <article className="card"><h3>Start small</h3><p>You do not need to buy a whole animal. Inspected beef can be offered in smaller packages when suppliers are ready.</p></article>
        </div>
      </section>
      <section className="section">
        <h2>Bring a beef club to your community</h2>
        <p>We are developing neighborhood, workplace and community purchasing groups. Hosts will be able to share educational resources and connect neighbors with participating ranchers. No inventory or recruitment fees. Host rewards are planned, subject to compliance review.</p>
      </section>
      <section className="section">
        <h2>Helping ranchers reach more families</h2>
        <p>Our goal is to connect local purchasing demand with available supply, simplify order coordination and help independent farms reach repeat customers.</p>
        <Link className="btn" href="/sell">Tell us about your farm</Link>
      </section>
    </main>
  );
}
