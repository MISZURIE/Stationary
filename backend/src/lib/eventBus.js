const EventEmitter = require('events');

class EventBus extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(50);
  }

  publish(event, data) {
    console.log(`📡 Event: ${event}`, JSON.stringify(data).substring(0, 100));
    this.emit(event, data);
  }

  subscribe(event, handler) {
    this.on(event, handler);
  }
}

const eventBus = new EventBus();

// Event constants
const EVENTS = {
  ORDER_CREATED: 'order.created',
  ORDER_CONFIRMED: 'order.confirmed',
  ORDER_SHIPPED: 'order.shipped',
  ORDER_CANCELLED: 'order.cancelled',
  PAYMENT_COMPLETED: 'payment.completed',
  INVENTORY_LOW_STOCK: 'inventory.low_stock',
  INVENTORY_RESERVED: 'inventory.reserved',
};

module.exports = { eventBus, EVENTS };
