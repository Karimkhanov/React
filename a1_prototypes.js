function runA1() {
    console.clear();
    console.log("Running A1 — Prototypes");

    // 1) Base "class" - This is our fundamental object.
    // We create a constructor function called Shape. It doesn't do anything on its own.
    function Shape() {}

    // We add methods to the prototype of Shape.
    // Anything that inherits from Shape will have access to these methods.
    // .prototype is a special object that all instances will share.
    Shape.prototype.getArea = function () { return 0; };
    Shape.prototype.describe = function () { return "Shape"; };

    // 2) Rectangle
    // TODO(a): Make Rectangle a constructor that calls the parent (Shape) and
    //          stores width/height on the instance.
    // This is the constructor for Rectangle.
    function Rectangle(width, height) {
        // Call the parent constructor (Shape). While Shape() is empty, this is good practice.
        Shape.call(this);
        // 'this' refers to the new object being created.
        // We store the width and height properties directly on the new rectangle instance.
        this.width = width;
        this.height = height;
    }

    // TODO(b): Prototype chain — link Rectangle.prototype -> Shape.prototype
    //          and restore Rectangle.prototype.constructor.
    // Here we set up inheritance.
    // Object.create(Shape.prototype) creates a new empty object whose __proto__ is Shape.prototype.
    // This makes Rectangle inherit from Shape.
    Rectangle.prototype = Object.create(Shape.prototype);
    // When we reset the prototype, the constructor link points back to Shape.
    // We must manually fix it to point back to Rectangle. This is important for 'instanceof' to work correctly.
    Rectangle.prototype.constructor = Rectangle;

    // TODO(c): Override getArea() on Rectangle.prototype to return width*height.
    // We are "overriding" the getArea method that we inherited from Shape.
    // This new version is specific to Rectangles.
    Rectangle.prototype.getArea = function(){
        // It uses the 'width' and 'height' properties stored on the instance.
        return this.width * this.height;
    };

    // TODO(d): Override describe() on Rectangle.prototype. Call the parent
    //          describe via Shape.prototype.describe.call(this) and append
    //          " Rectangle WxH".
    // We also override the describe method.
    Rectangle.prototype.describe = function(){
        // We want to include the description from the parent (Shape).
        // We use .call(this) to run the Shape's describe method in the context of our current instance.
        const parentDescription = Shape.prototype.describe.call(this);
        // Then we add the Rectangle-specific details.
        return `${parentDescription} Rectangle ${this.width}x${this.height}`;
    };

    // 3) Square
    // TODO(e): Square(side) should call Rectangle with width=height=side.
    // The Square constructor is simpler. It only takes one argument, 'side'.
    function Square(side) {
        // A square is just a special type of rectangle where width equals height.
        // We call the Rectangle constructor, passing 'side' for both width and height.
        Rectangle.call(this, side, side);
    }

    // TODO(f): Prototype chain — link Square.prototype -> Rectangle.prototype
    //          and restore Square.prototype.constructor.
    // We set up the prototype chain again, this time for Square.
    // Square inherits from Rectangle.
    Square.prototype = Object.create(Rectangle.prototype);
    // And just like before, we fix the constructor property to point to Square.
    Square.prototype.constructor = Square;

    // TODO(g): Override describe() on Square.prototype. Call the parent
    //          (Rectangle) describe and append " Square side=S".
    // We override describe one more time for Square.
    Square.prototype.describe = function(){
        // We call the parent's (Rectangle's) describe method to get its string.
        const parentDescription = Rectangle.prototype.describe.call(this);
        // Then we append the Square-specific information.
        return `${parentDescription} Square side=${this.width}`; // this.width or this.height, they are the same
    };

    // ─────────────────────────────────────────────────────────────────────
    // Self-checks (leave these as-is; adjust only when implementing)
    try {
        const r1 = new Rectangle(3, 4);
        const r2 = new Rectangle(5, 6);
        const sq = new Square(4);

        console.log("r1 area =", r1.getArea(), "(expect 12)");
        console.log("r2 area =", r2.getArea(), "(expect 30)");
        console.log("sq area =", sq.getArea(), "(expect 16)");

        // Method sharing: both rectangles should reference the SAME function
        console.log("shared getArea on Rectangle:", r1.getArea === r2.getArea, "(expect true)");

        // Prototype chain checks
        console.log("Shape in chain (sq):", Shape.prototype.isPrototypeOf(sq), "(expect true)");
        console.log("Rectangle in chain (sq):", Rectangle.prototype.isPrototypeOf(sq), "(expect true)");

        // Constructor pointers must be correct
        console.log("sq.constructor === Square:", sq.constructor === Square, "(expect true)");
        console.log("r1.constructor === Rectangle:", r1.constructor === Rectangle, "(expect true)");


        // Describe strings should compose parent+child info
        console.log("r1.describe():", r1.describe(), '(expect includes "Shape" and "Rectangle 3x4")');
        console.log("sq.describe():", sq.describe(), '(expect includes "Rectangle 4x4" and "Square side=4")');

    } catch (e) {
        console.log("Runtime error:", e.message);
    }
}