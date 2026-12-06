import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-background p-4">
    <div className="text-center">
      <h1 className="text-3xl font-display font-medium mb-2">Page not found</h1>
      <p className="text-muted-foreground mb-6">The address may be wrong, or the page has moved</p>
      <Button className="bg-accent hover:bg-accent/90" asChild>
        <Link to="/">Go to home page</Link>
      </Button>
    </div>
  </div>
);

export default NotFound;
