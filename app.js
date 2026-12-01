// =================================
// 1. HTMLの要素を取得　関数定義
// =================================

const addButton = document.getElementById("add-button");
const serviceInput = document.getElementById("service-input");
const updateInput = document.getElementById("update-input");

const serviceList = document.getElementById("service-list");
const reminderList = document.getElementById("reminder-list");


// =================================
// 2. サービス情報を保存する配列
// =================================

// localStorageから保存済みの情報を取得
const savedServices = localStorage.getItem("services");

// 保存されている情報があれば配列に変換
const services = savedServices
    ? JSON.parse(savedServices)
    : [];

function saveServices() {

    // 配列をJSON形式に変換して保存
    localStorage.setItem(
        "services",
        JSON.stringify(services)
    );

}

// =================================
// 3. 登録ボタンの処理　サービス名・更新日を取得
// =================================

addButton.addEventListener("click", () => {

    // 入力された情報を取得　
    const serviceName = serviceInput.value.trim();
    const update = updateInput.value;

    // 未入力チェック　なくてもいいかも
    if (serviceName === "" || update === "") {
        alert("サービス名と更新日を入力してください");
        return;
    }
    // 今日の日付を取得
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 入力された更新日を取得
    const inputDate = new Date(update);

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

    // 2つのリストを更新
    displayServices();
    displayReminders();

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
        // 編集ボタンの作成
        // =================================

        const editButton = document.createElement("button");

        editButton.textContent = "編集";

        // 編集ボタンの処理
        editButton.addEventListener("click", function() {

            // 新しい更新日を入力
            const newDate = prompt(
                "新しい更新日を入力してください（YYYY-MM-DD）",
                service.updateDate
            );

            // キャンセルされた場合は終了
            if (newDate === null) {
                return;
            }

            // 入力内容のチェック
            if (newDate.trim() === "") {
                alert("更新日を入力してください");
                return;
            }

            // 日付を取得
            const [year, month, day] =
                newDate.split("-").map(Number);

            const inputDate = new Date(year, month - 1, day);

            // 正しい日付かチェック
            if (
                !/^\d{4}-\d{2}-\d{2}$/.test(newDate) ||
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

            // 更新日を変更
            service.updateDate = newDate;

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
        li.appendChild(editButton);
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

        const [year, month, day] = service.updateDate.split("-").map(Number);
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

// 更新日の情報を年、月、日の3つに分けて配列へ代入
    const [year, month, day] = service.updateDate.split("-").map(Number);
    const updateDate = new Date(year, month - 1, day);

// サブスク終了までの日にちを計算
    const remainingDays = Math.round(
        (updateDate - today) / (1000 * 60 * 60 * 24)
    );

    li.textContent =
        service.name + " ：あと" + remainingDays + "日";

    reminderList.appendChild(li);

});
}

// =================================
// 6. ページ読み込み時のアニメーション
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
// 7. 更新日を過ぎたサービスの表示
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