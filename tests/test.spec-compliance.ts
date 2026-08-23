import chai = require("chai");
import { Target } from "./src/Target";

const toLayout = (structure: any) => {
    const root = new Target();
    Target.patch(root, structure);
    root.update();
    return root;
};

describe("layout", () => {
    describe("spec compliance gaps", () => {
        it("uses a non-CSS default flex-shrink behavior for regular flex items", () => {
            const root = toLayout({
                w: 200,
                h: 100,
                flex: { enabled: true },
                children: [{ w: 150, h: 50 }, { w: 150, h: 50 }],
            });

            const widths = root.children.map((child) => child.getLayoutW());

            chai.assert.deepEqual(widths, [150, 150]);
            chai.assert.notDeepEqual(widths, [100, 100]);
        });

        it("ignores flex item order, so source order is kept", () => {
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

            chai.assert.deepEqual(xs, [0, 100, 150]);
            chai.assert.notDeepEqual(xs, [80, 0, 50]);
        });

        it("ignores flex-basis on flex items", () => {
            const root = toLayout({
                w: 300,
                h: 100,
                flex: { enabled: true },
                children: [{ w: 50, h: 20, flexItem: { flexBasis: 120 } }, { w: 50, h: 20 }],
            });

            const widths = root.children.map((child) => child.getLayoutW());
            const xs = root.children.map((child) => child.getLayoutX());

            chai.assert.deepEqual(widths, [50, 50]);
            chai.assert.deepEqual(xs, [0, 50]);
            chai.assert.notDeepEqual(widths, [120, 50]);
            chai.assert.notDeepEqual(xs, [0, 120]);
        });
    });
});
