import { prepareRegisterDeliveryData } from "../mark-order-fulfillment-as-delivered"

describe("prepareRegisterDeliveryData", () => {
  it("divides the fulfillment-item quantity by the kit's required_quantity", () => {
    // Line item qty 1, kit required_quantity 3 -> fulfillment item qty 3.
    const order = {
      id: "order_1",
      items: [
        {
          id: "item_1",
          detail: { fulfilled_quantity: 1, delivered_quantity: 0 },
          variant: {
            inventory_items: [
              { inventory: { id: "iitem_1" }, required_quantity: 3 },
            ],
          },
        },
      ],
      fulfillments: [
        {
          id: "ful_1",
          items: [
            {
              line_item_id: "item_1",
              inventory_item_id: "iitem_1",
              quantity: 3,
            },
          ],
        },
      ],
    } as any

    const result = prepareRegisterDeliveryData({
      fulfillment: { id: "ful_1" } as any,
      order,
    })

    expect(result.items).toHaveLength(1)
    expect(result.items![0].id).toBe("item_1")
    expect(Number(result.items![0].quantity)).toBe(1)
  })

  it("falls back to the outstanding quantity when the kit changed after fulfillment (#15868)", () => {
    // The inventory item backing the fulfillment ("iitem_old") is no longer
    // linked to the variant - the kit was edited after fulfillment. Delivery
    // must still register the line item's outstanding quantity (1), not the raw
    // fulfillment-item quantity (3), which would exceed what was fulfilled.
    const order = {
      id: "order_1",
      items: [
        {
          id: "item_1",
          detail: { fulfilled_quantity: 1, delivered_quantity: 0 },
          variant: {
            inventory_items: [
              { inventory: { id: "iitem_new" }, required_quantity: 2 },
            ],
          },
        },
      ],
      fulfillments: [
        {
          id: "ful_1",
          items: [
            {
              line_item_id: "item_1",
              inventory_item_id: "iitem_old",
              quantity: 3,
            },
          ],
        },
      ],
    } as any

    const result = prepareRegisterDeliveryData({
      fulfillment: { id: "ful_1" } as any,
      order,
    })

    expect(result.items).toHaveLength(1)
    expect(result.items![0].id).toBe("item_1")
    expect(Number(result.items![0].quantity)).toBe(1)
  })
})
