import chai = require("chai");
import { Target } from "./src/Target";

const toLayout = (structure: any) => {
    const root = new Target();
    Target.patch(root, structure);
    root.update();
    return root;
};

describe("layout", () => {
    describe("spec compliance", () => {
        it("uses CSS-like default flex-shrink behavior for regular flex items", () => {
            const root = toLayout({
                w: 200,
                h: 100,
                flex: { enabled: true },
                children: [{ w: 150, h: 50 }, { w: 150, h: 50 }],
            });

            const widths = root.children.map((child) => child.getLayoutW());

            chai.assert.deepEqual(widths, [100, 100]);
        });

        it("keeps explicit shrink:0 non-shrinking while other items shrink", () => {
            const root = toLayout({
                w: 200,
                h: 100,
                flex: { enabled: true },
                children: [{ w: 150, h: 50, flexItem: { shrink: 0 } }, { w: 150, h: 50 }],
            });

            const widths = root.children.map((child) => child.getLayoutW());

            chai.assert.deepEqual(widths, [150, 50]);
        });

        it("supports flex item order", () => {
            const root = toLayout({
                w: 300,
                h: 100,
                flex: { enabled: true },
                children: [
                    { w: 100, h: 20, flexItem: { order: 2 } },
                    { w: 50, h: 20, flexItem: { order: -1 } },
                    { w: 30, h: 20 },
                ],
            });
            const xs = root.children.map((child) => child.getLayoutX());

            chai.assert.deepEqual(xs, [80, 0, 50]);
        });

        it("keeps source order for items with equal order", () => {
            const root = toLayout({
                w: 300,
                h: 100,
                flex: { enabled: true },
                children: [
                    { w: 40, h: 20, flexItem: { order: 1 } },
                    { w: 30, h: 20, flexItem: { order: 1 } },
                    { w: 20, h: 20, flexItem: { order: 0 } },
                ],
            });
            const xs = root.children.map((child) => child.getLayoutX());

            chai.assert.deepEqual(xs, [20, 60, 0]);
        });

        it("supports flex-basis on flex items", () => {
            const root = toLayout({
                w: 300,
                h: 100,
                flex: { enabled: true },
                children: [{ w: 50, h: 20, flexItem: { flexBasis: 120 } }, { w: 50, h: 20 }],
            });

            const widths = root.children.map((child) => child.getLayoutW());
            const xs = root.children.map((child) => child.getLayoutX());

            chai.assert.deepEqual(widths, [120, 50]);
            chai.assert.deepEqual(xs, [0, 120]);
        });

        it("applies flex-basis on the main axis for column containers", () => {
            const root = toLayout({
                w: 100,
                h: 300,
                flex: { enabled: true, direction: "column" },
                children: [{ w: 50, h: 20, flexItem: { flexBasis: 120 } }, { w: 50, h: 50 }],
            });

            const heights = root.children.map((child) => child.getLayoutH());
            const ys = root.children.map((child) => child.getLayoutY());

            chai.assert.deepEqual(heights, [120, 50]);
            chai.assert.deepEqual(ys, [0, 120]);
        });
    });
});
