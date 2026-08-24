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

        describe("WPT-style matrix", () => {
            [
                {
                    direction: "row",
                    rootSize: { w: 200, h: 100 },
                    children: [{ w: 150, h: 20 }, { w: 150, h: 30 }],
                    expectedMainSizes: [100, 100],
                    expectedMainOffsets: [0, 100],
                    sizeGetter: "getLayoutW",
                    offsetGetter: "getLayoutX",
                },
                {
                    direction: "row-reverse",
                    rootSize: { w: 200, h: 100 },
                    children: [{ w: 150, h: 20 }, { w: 150, h: 30 }],
                    expectedMainSizes: [100, 100],
                    expectedMainOffsets: [100, 0],
                    sizeGetter: "getLayoutW",
                    offsetGetter: "getLayoutX",
                },
                {
                    direction: "column",
                    rootSize: { w: 100, h: 200 },
                    children: [{ w: 50, h: 150 }, { w: 60, h: 150 }],
                    expectedMainSizes: [100, 100],
                    expectedMainOffsets: [0, 100],
                    sizeGetter: "getLayoutH",
                    offsetGetter: "getLayoutY",
                },
                {
                    direction: "column-reverse",
                    rootSize: { w: 100, h: 200 },
                    children: [{ w: 50, h: 150 }, { w: 60, h: 150 }],
                    expectedMainSizes: [100, 100],
                    expectedMainOffsets: [100, 0],
                    sizeGetter: "getLayoutH",
                    offsetGetter: "getLayoutY",
                },
            ].forEach((matrixCase) => {
                it(`uses CSS default flex-shrink:1 (${matrixCase.direction})`, () => {
                    const root = toLayout({
                        ...matrixCase.rootSize,
                        flex: { enabled: true, direction: matrixCase.direction },
                        children: matrixCase.children,
                    });

                    const sizes = root.children.map((child) => child[matrixCase.sizeGetter]());
                    const offsets = root.children.map((child) => child[matrixCase.offsetGetter]());

                    chai.assert.deepEqual(sizes, matrixCase.expectedMainSizes);
                    chai.assert.deepEqual(offsets, matrixCase.expectedMainOffsets);
                });
            });

            [
                {
                    direction: "row",
                    expectedMainOffsets: [80, 0, 50],
                    offsetGetter: "getLayoutX",
                },
                {
                    direction: "row-reverse",
                    expectedMainOffsets: [120, 250, 220],
                    offsetGetter: "getLayoutX",
                },
                {
                    direction: "column",
                    expectedMainOffsets: [70, 0, 30],
                    offsetGetter: "getLayoutY",
                },
                {
                    direction: "column-reverse",
                    expectedMainOffsets: [210, 270, 230],
                    offsetGetter: "getLayoutY",
                },
            ].forEach((matrixCase) => {
                it(`applies order before visual main-axis placement (${matrixCase.direction})`, () => {
                    const root = toLayout({
                        w: 300,
                        h: 300,
                        flex: { enabled: true, direction: matrixCase.direction },
                        children: [
                            { w: 100, h: 20, flexItem: { order: 2 } },
                            { w: 50, h: 30, flexItem: { order: -1 } },
                            { w: 30, h: 40 },
                        ],
                    });

                    const offsets = root.children.map((child) => child[matrixCase.offsetGetter]());

                    chai.assert.deepEqual(offsets, matrixCase.expectedMainOffsets);
                });
            });

            [
                {
                    direction: "row",
                    rootSize: { w: 300, h: 100 },
                    expectedMainSizes: [120, 70],
                    expectedMainOffsets: [0, 120],
                    sizeGetter: "getLayoutW",
                    offsetGetter: "getLayoutX",
                },
                {
                    direction: "row-reverse",
                    rootSize: { w: 300, h: 100 },
                    expectedMainSizes: [120, 70],
                    expectedMainOffsets: [180, 110],
                    sizeGetter: "getLayoutW",
                    offsetGetter: "getLayoutX",
                },
                {
                    direction: "column",
                    rootSize: { w: 100, h: 300 },
                    expectedMainSizes: [120, 30],
                    expectedMainOffsets: [0, 120],
                    sizeGetter: "getLayoutH",
                    offsetGetter: "getLayoutY",
                },
                {
                    direction: "column-reverse",
                    rootSize: { w: 100, h: 300 },
                    expectedMainSizes: [120, 30],
                    expectedMainOffsets: [180, 150],
                    sizeGetter: "getLayoutH",
                    offsetGetter: "getLayoutY",
                },
            ].forEach((matrixCase) => {
                it(`uses flex-basis as main-axis base size (${matrixCase.direction})`, () => {
                    const root = toLayout({
                        ...matrixCase.rootSize,
                        flex: { enabled: true, direction: matrixCase.direction },
                        children: [{ w: 50, h: 20, flexItem: { flexBasis: 120 } }, { w: 70, h: 30 }],
                    });

                    const sizes = root.children.map((child) => child[matrixCase.sizeGetter]());
                    const offsets = root.children.map((child) => child[matrixCase.offsetGetter]());

                    chai.assert.deepEqual(sizes, matrixCase.expectedMainSizes);
                    chai.assert.deepEqual(offsets, matrixCase.expectedMainOffsets);
                });
            });

            it("weights shrink by flex-shrink factors", () => {
                const root = toLayout({
                    w: 240,
                    h: 100,
                    flex: { enabled: true },
                    children: [
                        { w: 120, h: 20, flexItem: { shrink: 1 } },
                        { w: 120, h: 20, flexItem: { shrink: 2 } },
                        { w: 120, h: 20, flexItem: { shrink: 0 } },
                    ],
                });

                const widths = root.children.map((child) => child.getLayoutW());
                const xs = root.children.map((child) => child.getLayoutX());

                chai.assert.deepEqual(widths, [80, 40, 120]);
                chai.assert.deepEqual(xs, [0, 80, 120]);
            });
        });
    });
});
