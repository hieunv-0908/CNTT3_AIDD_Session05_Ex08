import {useEffect, useState} from 'react';

const DEFAULT_DATE = '2026-12-14';

export default function Rooms({onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(DEFAULT_DATE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/rooms').then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      }),
      fetch('/api/bookings').then((response) => {
        if (!response.ok) throw new Error('Không tải được dữ liệu lịch đặt');
        return response.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (active) {
          setRooms(roomsData);
          setBookings(bookingsData);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="status-text">Đang tải danh sách phòng...</p>;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <p>Chưa có phòng họp nào.</p>
      </div>
    );
  }

  const countBookingsForRoom = (roomId) =>
    bookings.filter(
      (booking) => booking.roomId === roomId && booking.date === selectedDate && !booking.cancelledAt,
    ).length;

  return (
    <section aria-label="Danh sách phòng họp">
      <div className="rooms-toolbar">
        <p className="rooms-subtitle">Chọn phòng họp phù hợp và đặt lịch nhanh chóng</p>
        <label className="rooms-date-filter">
          Ngày xem lịch
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </label>
      </div>
      <div className="room-grid">
        {rooms.map((room) => {
          const bookingCount = countBookingsForRoom(room.id);
          return (
            <article key={room.id} className="room-card">
              <div className="room-card-info">
                <h2 className="room-name">{room.name}</h2>
                <p className="room-capacity">Sức chứa: {room.capacity} người</p>
                <p className="room-booking-count">{bookingCount} lịch trong ngày</p>
              </div>
              <button
                type="button"
                className="btn-primary room-book-btn"
                onClick={() => onBookRoom(room.id)}
              >
                Đặt phòng này
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
