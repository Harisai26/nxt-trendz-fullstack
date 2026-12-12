import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-muted/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-heading text-lg font-extrabold text-primary-foreground">
              N
            </span>
            <span className="font-heading text-xl font-extrabold">Nxt Trendz</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            A full-stack e-commerce portfolio project built with React, Node.js, Express and MongoDB.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Shop</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/products" className="hover:text-foreground">All products</Link></li>
            <li><Link to="/products?sort=newest" className="hover:text-foreground">New arrivals</Link></li>
            <li><Link to="/products?sort=rating" className="hover:text-foreground">Top rated</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Account</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/profile" className="hover:text-foreground">Profile</Link></li>
            <li><Link to="/orders" className="hover:text-foreground">Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-foreground">Wishlist</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        Portfolio demonstration. All products, prices and images are fictional and no real orders are placed.
      </div>
    </footer>
  );
}
