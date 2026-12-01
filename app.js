
// =================================
// 1. HTMLの要素を取得
// =================================

const addButton = document.getElementById("add-button");
const serviceInput = document.getElementById("service-input");
const updateInput = document.getElementById("update-input");

const serviceList = document.getElementById("service-list");
const reminderList = document.getElementById("reminder-list");
const expiredList = document.getElementById("expired-list");


// =================================
// 2. サービス情報を保存する配列
// =================================

// localStorageから保存済みの情報を取得
const savedServices = localStorage.getItem("services");

// 保存されている情報があれば配列に変換
const services = savedServices
    ? JSON.parse(savedServices)
    : [];


// =================================
// 2-1. サービス情報を保存する関数
// =================================

function saveServices() {

    // 配列をJSON形式に変換して保存
    localStorage.setItem(
        "services",
        JSON.stringify(services)
    );

}


// =================================
// 3. 登録ボタンの処理
// =================================

addButton.addEventListener("click", () => {

    // 入力された情報を取得
    const serviceName = serviceInput.value.trim();
    const update = updateInput.value;

    // 未入力チェック
    if (serviceName === "" || update === "") {
        alert("サービス名と更新日を入力してください");
        return;
    }

    // 入力された日付を分解
    const [year, month, day] = update.split("-").map(Number);

    // 日付を取得
    const inputDate = new Date(year, month - 1, day);

    // 正しい日付かチェック
    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(update) ||
        inputDate.getFullYear() !== year ||
        inputDate.getMonth() !== month - 1 ||
        inputDate.getDate() !== day
    ) {
        alert("正しい日付を入力してください");
        return;
    }

    // 今日の日付を取得
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 過去の日付かチェック
    if (inputDate < today) {
        alert("過去の日付です！");
        return;
    }

    // サービス情報を作成
    const service = {
        name: serviceName,
        updateDate: update
    };

    // 配列に登録
    services.push(service);

    // localStorageに保存
    saveServices();

    // 3つのリストを更新
    displayServices();
    displayReminders();
    displayExpired();

    // 入力欄をリセット
    serviceInput.value = "";
    updateInput.value = "";

});


// =================================
// 4. 登録サービス一覧の表示
// =================================

function displayServices() {

    // リストを一度空にする
    serviceList.innerHTML = "";

    // 登録されたサービスを順番に表示
    services.forEach(function(service, index) {

        const li = document.createElement("li");

        li.textContent =
            service.name + " ：更新日 " + service.updateDate;


        // =================================
        // 更新ボタンの作成
        // =================================

        const updateButton = document.createElement("button");

        updateButton.textContent = "更新";

        // 更新ボタンの処理
        updateButton.addEventListener("click", function() {

            // 現在の更新日を取得
            const [year, month, day] =
                service.updateDate.split("-").map(Number);

            // 1か月後の年月を取得
            const nextMonth = new Date(year, month, 1);

            // 1か月後の月の最終日を取得
            const lastDay = new Date(
                nextMonth.getFullYear(),
                nextMonth.getMonth() + 1,
                0
            ).getDate();

            // 翌月に同じ日付が存在しない場合は月末に調整
            const newDay = Math.min(day, lastDay);

            // 新しい更新日を作成
            const newDate = new Date(
                nextMonth.getFullYear(),
                nextMonth.getMonth(),
                newDay
            );

            // YYYY-MM-DD形式に変換
            const newUpdateDate =
                newDate.getFullYear() + "-" +
                String(newDate.getMonth() + 1).padStart(2, "0") + "-" +
                String(newDate.getDate()).padStart(2, "0");

            // 更新日を変更
            service.updateDate = newUpdateDate;

            // localStorageに保存
            saveServices();

            // 3つのリストを更新
            displayServices();
            displayReminders();
            displayExpired();

        });


        // =================================
        // 削除ボタンの作成
        // =================================

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "削除";

        // 削除ボタンの処理
        deleteButton.addEventListener("click", function() {

            // 配列から該当するサービスを削除
            services.splice(index, 1);

            // localStorageに保存
            saveServices();

            // 3つのリストを更新
            displayServices();
            displayReminders();
            displayExpired();

        });


        // ボタンをリストに追加
        li.appendChild(updateButton);
        li.appendChild(deleteButton);

        serviceList.appendChild(li);

    });
}


// =================================
// 5. 更新日が近いサービスの表示
// =================================

function displayReminders() {

    // リストを一度空にする
    reminderList.innerHTML = "";

    // 今日の日付を取得
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 更新日が7日以内のサービスを抽出
    const reminders = services.filter(function(service) {

        const [year, month, day] =
            service.updateDate.split("-").map(Number);

        const updateDate = new Date(year, month - 1, day);

        const diff = updateDate - today;

        const remainingDays = Math.round(
            diff / (1000 * 60 * 60 * 24)
        );

        // 7日以内ならtrue
        return remainingDays >= 0 && remainingDays <= 7;

    });


    // 抽出したサービスを表示
    reminders.forEach(function(service) {

        const li = document.createElement("li");

        // 更新日の情報を年、月、日の3つに分ける
        const [year, month, day] =
            service.updateDate.split("-").map(Number);

        const updateDate = new Date(year, month - 1, day);

        // サブスク更新までの日数を計算
        const remainingDays = Math.round(
            (updateDate - today) / (1000 * 60 * 60 * 24)
        );

        li.textContent =
            service.name + " ：あと" + remainingDays + "日";

        reminderList.appendChild(li);

    });

}


// =================================
// 6. 更新日を過ぎたサービスの表示
// =================================

function displayExpired() {

    // リストを一度空にする
    expiredList.innerHTML = "";

    // 今日の日付を取得
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 更新日を過ぎたサービスを抽出
    const expiredServices = services.filter(function(service) {

        const [year, month, day] =
            service.updateDate.split("-").map(Number);

        const updateDate = new Date(year, month - 1, day);

        // 今日より前ならtrue
        return updateDate < today;

    });


    // 抽出したサービスを表示
    expiredServices.forEach(function(service) {

        const li = document.createElement("li");

        li.textContent =
            service.name + " ：更新期限切れ";

        expiredList.appendChild(li);

    });

}


// =================================
// 7. ページ読み込み時のアニメーション
// =================================

window.addEventListener("load", function() {

    document.body.animate(
        [
            { opacity: 0 },
            { opacity: 1 }
        ],
        {
            duration: 1500,
            easing: "ease",
            fill: "forwards"
        }
    );

});


// =================================
// 8. 保存されたサービス情報を表示
// =================================

displayServices();
displayReminders();
displayExpired();
