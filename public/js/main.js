// public/js/main.js
const socket = io();
const moistureEl = document.getElementById("moisture");
const stateEl = document.getElementById("state");
const cropSelect = document.getElementById("cropSelect");

socket.on("SensorUpdate", (data) => {
  const { moisture, state } = data;
  if (moistureEl) moistureEl.innerText = `${moisture.toFixed(1)}%`;

  if (stateEl) {
    if (state === "DRY") {
      stateEl.innerText = "Đất khô - cần tưới nước";
      stateEl.className = "status DRY";
    } else if (state === "OPTIMAL") {
      stateEl.innerText = "Đất đạt độ ẩm tối ưu";
      stateEl.className = "status OPTIMAL";
    } else {
      stateEl.innerText = "Đất quá ẩm - tạm ngưng tưới";
      stateEl.className = "status WET";
    }
  }
});

// Gửi loại cây trồng hiện tại khi người dùng thay đổi
if (cropSelect) {
  cropSelect.addEventListener("change", () => {
    socket.emit("ChangeCrop", { crop: cropSelect.value });
  });
}
