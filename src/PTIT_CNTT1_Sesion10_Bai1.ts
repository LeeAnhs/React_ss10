class Passenger {
  static nextId = 1;
  passengerId: number;
  name: string;
  passportNumber: string;
  constructor(name: string, passportNumber: string) {
    this.passengerId = Passenger.nextId++;
    this.name = name;
    this.passportNumber = passportNumber;
  }
  getDetails() { return `ID: ${this.passengerId}, Name: ${this.name}, Passport: ${this.passportNumber}`; }
}

abstract class Flight {
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: Date;
  capacity: number;
  bookedSeats: number = 0;
  constructor(flightNumber: string, origin: string, destination: string, departureTime: Date, capacity: number) {
    this.flightNumber = flightNumber;
    this.origin = origin;
    this.destination = destination;
    this.departureTime = departureTime;
    this.capacity = capacity;
  }
  bookSeat() { this.bookedSeats++; }
  isFull() { return this.bookedSeats >= this.capacity; }
  abstract calculateBaggageFee(weight: number): number;
}
class DomesticFlight extends Flight { calculateBaggageFee(weight: number) { return weight * 50000; } }
class InternationalFlight extends Flight { calculateBaggageFee(weight: number) { return weight * 10; } }

class Booking {
  static nextId = 1;
  bookingId: number;
  passenger: Passenger;
  flight: Flight;
  numberOfTickets: number;
  totalCost: number;
  constructor(passenger: Passenger, flight: Flight, numberOfTickets: number, totalCost: number) {
    this.bookingId = Booking.nextId++;
    this.passenger = passenger;
    this.flight = flight;
    this.numberOfTickets = numberOfTickets;
    this.totalCost = totalCost;
  }
  getBookingDetails() {
    return `BookingID: ${this.bookingId}, Passenger: ${this.passenger.name}, Flight: ${this.flight.flightNumber}, Tickets: ${this.numberOfTickets}, Total: ${this.totalCost}`;
  }
}

class GenericRepository<T> {
  items: T[] = [];
  add(item: T) { this.items.push(item); }
  getAll() { return this.items; }
  find(predicate: (item: T) => boolean) { return this.items.find(predicate); }
  remove(predicate: (item: T) => boolean) { this.items = this.items.filter(item => !predicate(item)); }
}

class AirlineManager {
  flightRepo = new GenericRepository<Flight>();
  passengerRepo = new GenericRepository<Passenger>();
  bookingRepo = new GenericRepository<Booking>();

  addFlight(flight: Flight) { this.flightRepo.add(flight); }
  addPassenger(name: string, passportNumber: string) {
    const p = new Passenger(name, passportNumber); this.passengerRepo.add(p);
  }
  createBooking(passengerId: number, flightNumber: string, numberOfTickets: number) {
    const passenger = this.passengerRepo.find(p => p.passengerId === passengerId);
    const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
    if (!passenger || !flight || flight.bookedSeats + numberOfTickets > flight.capacity) return;
    for (let i = 0; i < numberOfTickets; i++) flight.bookSeat();
    const totalCost = numberOfTickets * 1000000;
    const booking = new Booking(passenger, flight, numberOfTickets, totalCost);
    this.bookingRepo.add(booking);
    alert("Đặt vé thành công!\n" + booking.getBookingDetails());
  }
  cancelBooking(bookingId: number) {
    const booking = this.bookingRepo.find(b => b.bookingId === bookingId);
    if (booking) {
      booking.flight.bookedSeats -= booking.numberOfTickets;
      this.bookingRepo.remove(b => b.bookingId === bookingId);
      alert("Đã hủy.");
    }
  }
  listAvailableFlights(origin: string, destination: string) {
    const result = this.flightRepo.getAll()
      .filter(f => f.origin === origin && f.destination === destination && !f.isFull())
      .map(f => `Flight: ${f.flightNumber}, Time: ${f.departureTime.toLocaleString()}, Seats trống: ${f.capacity - f.bookedSeats}`)
      .join('\n');
    alert(result || "Không có chuyến nào phù hợp!");
  }
  listBookingsByPassenger(passengerId: number) {
    const result = this.bookingRepo.getAll()
      .filter(b => b.passenger.passengerId === passengerId)
      .map(b => b.getBookingDetails())
      .join('\n');
    alert(result || "Không có vé nào!");
  }
  calculateTotalRevenue() {
    alert(this.bookingRepo.getAll().reduce((sum, b) => sum + b.totalCost, 0) + " VND");
  }
  countFlightsByType() {
    let d = 0, i = 0;
    this.flightRepo.getAll().forEach(f => f instanceof DomesticFlight ? d++ : i++);
    alert(`Nội địa: ${d}, Quốc tế: ${i}`);
  }
  updateFlightTime(flightNumber: string, newDepartureTime: Date) {
    const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
    if (flight) flight.departureTime = newDepartureTime;
  }
  getFlightPassengerList(flightNumber: string) {
    const ps = this.bookingRepo.getAll()
      .filter(b => b.flight.flightNumber === flightNumber)
      .map(b => b.passenger.getDetails());
    alert(ps.join('\n') || "Không có hành khách nào!");
  }
  showPassengers() {
    const ps = this.passengerRepo.getAll().map(p => p.getDetails()).join('\n');
    alert(ps || "Chưa có hành khách nào!");
  }
  showFlights() {
    const fs = this.flightRepo.getAll().map(f => `Flight: ${f.flightNumber}, From: ${f.origin}, To: ${f.destination}, Time: ${f.departureTime.toLocaleString()}`).join('\n');
    alert(fs || "Chưa có chuyến bay nào!");
  }
}

const manager = new AirlineManager();
while (true) {
  const c = prompt(
    "1.Thêm hành khách\n2.Thêm chuyến bay\n3.Đặt vé\n4.Hủy vé\n5.Xem chuyến trống\n6.Xem vé theo khách\n7.Doanh thu\n8.Thống kê loại\n9.Cập nhật giờ\n10.Danh sách khách trên chuyến\n0.Thoát\nChọn: "
  );
  switch (c) {
    case "1":
      manager.addPassenger(prompt("Tên: "), prompt("Hộ chiếu: "));
      break;
    case "2":
      const t = prompt("1.Nội địa 2.Quốc tế: ");
      const f = prompt("Số hiệu: ");
      const o = prompt("Nơi đi: ");
      const d = prompt("Nơi đến: ");
      const time = new Date(prompt("Thời gian(yyyy-mm-dd HH:MM): "));
      const cap = +prompt("Sức chứa: ");
      manager.addFlight(t === "1" ? new DomesticFlight(f, o, d, time, cap) : new InternationalFlight(f, o, d, time, cap));
      break;
    case "3":
      manager.showPassengers();
      const pid = +prompt("ID khách: ");
      manager.showFlights();
      const fn = prompt("Số hiệu chuyến: ");
      const n = +prompt("Số vé: ");
      manager.createBooking(pid, fn, n);
      break;
    case "4":
      const bid = +prompt("ID đặt vé: ");
      manager.cancelBooking(bid);
      break;
    case "5":
      manager.listAvailableFlights(prompt("Nơi đi: "), prompt("Nơi đến: "));
      break;
    case "6":
      manager.showPassengers();
      manager.listBookingsByPassenger(+prompt("ID khách: "));
      break;
    case "7":
      manager.calculateTotalRevenue();
      break;
    case "8":
      manager.countFlightsByType();
      break;
    case "9":
      manager.showFlights();
      manager.updateFlightTime(prompt("Số hiệu chuyến: "), new Date(prompt("Giờ mới(yyyy-mm-dd HH:MM): ")));
      break;
    case "10":
      manager.showFlights();
      manager.getFlightPassengerList(prompt("Số hiệu chuyến: "));
      break;
    case "0":
      alert("Tạm biệt!");
      throw "Exit";
    default:
      break;
  }
}