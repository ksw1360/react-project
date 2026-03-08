import { useState, useEffect } from "react";
import "./App.css";

function App() {
  // 1. 상태 초기화
  const [book, setBook] = useState({
    isbn: "",
    title: "",
    author: "",
    publisher: "",
    price: "",
    totalQty: "",
    availQty: "",
  });

  // ⭐ 책 목록을 담을 배열
  const [bookList, setBookList] = useState([]);

  // ⭐ 백엔드에서 책 목록을 가져오는 함수
  const fetchBooks = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/books");
      const data = await response.json();
      setBookList(data);
    } catch (error) {
      console.error("목록 불러오기 실패:", error);
    }
  };

  // ⭐ 화면이 처음 켜질 때 딱 한 번! 목록을 불러옵니다.
  useEffect(() => {
    fetchBooks();
  }, []);

  // 🚨 타자 칠 때마다 값을 저장해 줌
  const handleChange = (e) => {
    const { name, value } = e.target;
    setBook({
      ...book,
      [name]: value,
    });
  };

  // ⭐ 대여 버튼 클릭 시 실행될 함수
  const handleRent = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/books/${id}/rent`,
        {
          method: "PUT",
        },
      );

      const message = await response.text();
      alert(message); // "대여가 완료되었습니다!" 팝업 띄우기

      if (response.ok) {
        fetchBooks(); // 대여 성공했으니 목록을 다시 불러와서 남은 수량을 갱신!
      }
    } catch (error) {
      alert("대여 중 오류가 발생했습니다.");
    }
  };

  // 3. 백엔드로 데이터 전송
  const handleSave = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/books", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(book),
      });

      if (response.ok) {
        alert("도서 정보가 성공적으로 저장되었습니다!");

        setBook({
          isbn: "",
          title: "",
          author: "",
          publisher: "",
          price: "",
          totalQty: "",
          availQty: "",
        });
        fetchBooks(); // 저장 성공 후 목록 새로고침!
      } else {
        alert("저장에 실패했습니다. 서버를 확인해주세요.");
      }
    } catch (error) {
      console.error("통신 에러 발생:", error);
      alert("서버와 연결할 수 없습니다.");
    }
  };

  return (
    // 👇 모든 화면을 감싸는 가장 큰 상자 열기
    <div style={{ padding: "20px" }}>
      <h1>Library Management</h1>

      <div style={{ marginBottom: "10px" }}>
        <label>ISBN: </label>
        <input
          type="text"
          name="isbn"
          value={book.isbn}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginBottom: "10px" }}>
        <label>도서명: </label>
        <input
          type="text"
          name="title"
          value={book.title}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginBottom: "10px" }}>
        <label>저자: </label>
        <input
          type="text"
          name="author"
          value={book.author}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginBottom: "10px" }}>
        <label>출판사: </label>
        <input
          type="text"
          name="publisher"
          value={book.publisher}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginBottom: "10px" }}>
        <label>가격: </label>
        <input
          type="text"
          name="price"
          value={book.price}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginBottom: "10px" }}>
        <label>총 보유 수량: </label>
        <input
          type="text"
          name="totalQty"
          value={book.totalQty}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginBottom: "10px" }}>
        <label>현재 대출 가능한 수량: </label>
        <input
          type="text"
          name="availQty"
          value={book.availQty}
          onChange={handleChange}
        />
      </div>

      <button onClick={handleSave} style={{ marginTop: "20px" }}>
        도서 정보 저장 테스트
      </button>

      {/* 👇 새로 추가된 목록 화면 👇 */}
      <hr style={{ margin: "30px 0" }} />
      <h2>도서 목록</h2>

      <table
        border="1"
        cellPadding="10"
        style={{
          width: "100%",
          textAlign: "center",
          borderCollapse: "collapse",
        }}
      >
        <thead style={{ backgroundColor: "#333", color: "white" }}>
          <tr>
            <th>번호(ID)</th>
            <th>도서명</th>
            <th>저자</th>
            <th>총 수량</th>
            <th>남은 수량</th>
            <th>대여하기</th>
          </tr>
        </thead>
        <tbody>
          {bookList.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.title}</td>
              <td>{item.author}</td>
              <td>{item.totalCount}</td>
              <td
                style={{
                  color: item.availableCount > 0 ? "lightgreen" : "red",
                  fontWeight: "bold",
                }}
              >
                {item.availableCount > 0
                  ? `${item.availableCount}권 남음`
                  : "대여 불가"}
              </td>
              <td>
                <button
                  onClick={() => handleRent(item.id)}
                  disabled={item.availableCount <= 0}
                  style={{
                    cursor: item.availableCount > 0 ? "pointer" : "not-allowed",
                  }}
                >
                  {item.availableCount > 0 ? "대여" : "품절"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    // 👆 모든 화면을 감싸는 가장 큰 상자 닫기 (이게 아까 빠져있었어요!)
  );
}

export default App;
