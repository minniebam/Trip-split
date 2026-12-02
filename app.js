// ========================================
// SUPABASE CONFIG
// ========================================

const SUPABASE_URL =
  "https://gkuxjtyhfgkrkmpiggej.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_OcIfdB9tiRuQX4yjTfNCTA_c9I3oPoI";

const supabaseClient = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// ========================================
// SWITCH AUTH FORMS
// ========================================

function showSignUp() {
  document
    .getElementById("loginForm")
    .classList.add("hidden");

  document
    .getElementById("signupForm")
    .classList.remove("hidden");

  clearMessage();
}

function showLogin() {
  document
    .getElementById("signupForm")
    .classList.add("hidden");

  document
    .getElementById("loginForm")
    .classList.remove("hidden");

  clearMessage();
}


// ========================================
// CREATE ACCOUNT
// ========================================

async function signUp() {
  const email = document
    .getElementById("signupEmail")
    .value
    .trim();

  const password = document
    .getElementById("signupPassword")
    .value;

  const confirmPassword = document
    .getElementById("signupConfirmPassword")
    .value;

  if (!email || !password || !confirmPassword) {
    showMessage("Please complete all fields.", "error");
    return;
  }

  if (password.length < 6) {
    showMessage(
      "Password must contain at least 6 characters.",
      "error"
    );
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Passwords do not match.", "error");
    return;
  }

  const { data, error } =
    await supabaseClient.auth.signUp({
      email,
      password
    });

  if (error) {
    console.error("Sign up error:", error);
    showMessage(error.message, "error");
    return;
  }

  showMessage(
    "Account created successfully!",
    "success"
  );

  setTimeout(() => {
    showLogin();
  }, 1200);
}


// ========================================
// SIGN IN
// ========================================

async function signIn() {
  const email = document
    .getElementById("loginEmail")
    .value
    .trim();

  const password = document
    .getElementById("loginPassword")
    .value;

  if (!email || !password) {
    showMessage(
      "Please enter your email and password.",
      "error"
    );
    return;
  }

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) {
    console.error("Sign in error:", error);
    showMessage(error.message, "error");
    return;
  }

  showMainApp(data.user);
}


// ========================================
// SIGN OUT
// ========================================

async function signOut() {
  const { error } =
    await supabaseClient.auth.signOut();

  if (error) {
    console.error("Sign out error:", error);
    return;
  }

  document
    .getElementById("mainApp")
    .classList.add("hidden");

  document
    .getElementById("tripDetail")
    .classList.add("hidden");

  document
    .querySelector(".auth-container")
    .classList.remove("hidden");

  document.getElementById("loginPassword").value = "";

  localStorage.removeItem("currentTripId");

  showLogin();
}


// ========================================
// AUTH MESSAGE
// ========================================

function showMessage(message, type) {
  const element =
    document.getElementById("authMessage");

  element.textContent = message;

  element.className =
    type === "success"
      ? "message-success"
      : "message-error";
}

function clearMessage() {
  const element =
    document.getElementById("authMessage");

  element.textContent = "";
  element.className = "";
}


// ========================================
// MAIN APP
// ========================================

function showMainApp(user) {
  document
    .querySelector(".auth-container")
    .classList.add("hidden");

  document
    .getElementById("tripDetail")
    .classList.add("hidden");

  document
    .getElementById("mainApp")
    .classList.remove("hidden");

  document
    .getElementById("userEmail")
    .textContent = user.email;

  loadTrips();
}


// ========================================
// CREATE TRIP MODAL
// ========================================

function showCreateTrip() {
  resetSaveTripButton();

  document
    .getElementById("createTripModal")
    .classList.remove("hidden");

  document.getElementById("tripMessage").textContent = "";
}

function closeCreateTrip() {
  document
    .getElementById("createTripModal")
    .classList.add("hidden");
}


// ========================================
// CREATE TRIP
// ========================================

async function createTrip() {
  const saveButton =
    document.getElementById("saveTripBtn");

  // ป้องกันการกดซ้ำ
  if (saveButton.disabled) {
    return;
  }

  const name = document
    .getElementById("tripName")
    .value
    .trim();

  const startDate = document
    .getElementById("tripStartDate")
    .value;

  const endDate = document
    .getElementById("tripEndDate")
    .value;

  const currency = document
    .getElementById("tripCurrency")
    .value;

  const message =
    document.getElementById("tripMessage");

  message.textContent = "";

  if (!name) {
    message.textContent = "กรุณากรอกชื่อทริป";
    return;
  }

  if (!startDate || !endDate) {
    message.textContent =
      "กรุณาเลือกวันที่เริ่มต้นและวันที่สิ้นสุด";
    return;
  }

  if (endDate < startDate) {
    message.textContent =
      "วันที่สิ้นสุดต้องไม่อยู่ก่อนวันที่เริ่มต้น";
    return;
  }

  // ========================================
// START LOADING
// ========================================

const loadingStartTime = Date.now();

saveButton.disabled = true;

saveButton.innerHTML = `
  <span class="btn-spinner"></span>
  <span>กำลังสร้างทริป...</span>
`;

saveButton.classList.add("is-loading");

  const {
    data: { user },
    error: userError
  } = await supabaseClient.auth.getUser();

  if (userError || !user) {
  console.error(
    "Get user error:",
    userError
  );

  message.textContent =
    "ไม่พบผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่";

  showToast(
    "ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่",
    "Session หมดอายุ",
    "error"
  );

  resetSaveTripButton();

  return;
}

  const { data, error } = await supabaseClient
    .from("trips")
    .insert({
      user_id: user.id,
      name,
      start_date: startDate,
      end_date: endDate,
      currency
    })
    .select()
    .single();

  if (error) {
  console.error(
    "Create trip error:",
    error
  );

  message.textContent =
    "สร้างทริปไม่สำเร็จ";

  showToast(
    error.message ||
      "ไม่สามารถสร้างทริปได้",
    "สร้างทริปไม่สำเร็จ",
    "error"
  );

  resetSaveTripButton();

  return;
}

document.getElementById("tripName").value = "";
document.getElementById("tripStartDate").value = "";
document.getElementById("tripEndDate").value = "";
document.getElementById("tripCurrency").value = "THB";

const elapsed =
  Date.now() - loadingStartTime;

const minimumLoadingTime = 500;

if (elapsed < minimumLoadingTime) {
  await new Promise((resolve) =>
    setTimeout(
      resolve,
      minimumLoadingTime - elapsed
    )
  );
}

resetSaveTripButton();

closeCreateTrip();

await loadTrips();

showToast(
  "สร้างทริปเรียบร้อยแล้ว"
);
}

// ========================================
// LOAD TRIPS
// ========================================

async function loadTrips() {
  const tripList =
    document.getElementById("tripList");

  tripList.innerHTML = `
    <div class="empty-state">
      <h3>กำลังโหลดข้อมูล...</h3>
    </div>
  `;

  const { data, error } = await supabaseClient
    .from("trips")
    .select("*")
    .order("start_date", { ascending: true });

  if (error) {
    console.error("Load trips error:", error);

    tripList.innerHTML = `
      <div class="empty-state">
        <h3>ไม่สามารถโหลดข้อมูลทริปได้</h3>
        <p>${escapeHtml(error.message)}</p>
      </div>
    `;

    return;
  }

  if (!data || data.length === 0) {
    tripList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🌴</div>
        <h3>ยังไม่มีทริป</h3>
        <p>
          สร้างทริปแรก แล้วเริ่มหารค่าใช้จ่ายกับเพื่อนกันเลย
        </p>
      </div>
    `;

    return;
  }

  tripList.innerHTML = data
    .map((trip) => {
      return `
        <div
          class="trip-card"
          data-trip-id="${trip.id}"
        >
          <div class="trip-icon">✈️</div>

          <div class="trip-info">
            <h3>${escapeHtml(trip.name)}</h3>

            <p>
              ${formatDate(trip.start_date)}
              -
              ${formatDate(trip.end_date)}
            </p>

            <span class="currency-badge">
              ${escapeHtml(trip.currency)}
            </span>
          </div>
        </div>
      `;
    })
    .join("");

  document
    .querySelectorAll(".trip-card")
    .forEach((card) => {
      card.addEventListener("click", () => {
        openTrip(card.dataset.tripId);
      });
    });
}


// ========================================
// OPEN TRIP DETAIL
// ========================================

async function openTrip(tripId) {
  localStorage.setItem(
    "currentTripId",
    tripId
  );

  const mainApp =
    document.getElementById("mainApp");

  const tripDetail =
    document.getElementById("tripDetail");

  if (!mainApp || !tripDetail) {
    console.error(
      "ไม่พบ mainApp หรือ tripDetail ใน index.html"
    );
    return;
  }

  // เปิดหน้า Trip Detail และแสดง Loading ก่อน Query
  mainApp.classList.add("hidden");
  tripDetail.classList.remove("hidden");

  showTripLoading();

  // โหลดข้อมูล Trip
  const {
    data: trip,
    error
  } = await supabaseClient
    .from("trips")
    .select("*")
    .eq("id", tripId)
    .single();

  if (error) {
    console.error(
      "Load trip detail error:",
      error
    );

    showTripLoadError(
      "ไม่สามารถโหลดข้อมูลทริปได้ กรุณาลองใหม่"
    );

    return;
  }

  // แสดงข้อมูล Trip
  document
    .getElementById("detailTripName")
    .textContent = trip.name;

  document
    .getElementById("detailTripDate")
    .textContent =
      `${formatDate(trip.start_date)} - ${formatDate(trip.end_date)}`;

  document
    .getElementById("detailTripCurrency")
    .textContent = trip.currency;

  // โหลดข้อมูล Dashboard
  await loadMembers(tripId);
  await loadExpenses(tripId);
  await calculateSettlements(tripId);
  await loadSettlementHistory(tripId);
  await loadCategoryBreakdown(tripId);

  // ข้อมูลพร้อมแล้ว
  hideTripLoading();
}


// ========================================
// BACK TO TRIPS
// ========================================

function backToTrips() {
  document
    .getElementById("tripDetail")
    .classList.add("hidden");

  document
    .getElementById("mainApp")
    .classList.remove("hidden");

  loadTrips();
}


// ========================================
// ADD MEMBER MODAL
// ========================================

function showAddMember() {
  resetSaveMemberButton();

  document
    .getElementById("addMemberModal")
    .classList.remove("hidden");

  document.getElementById("memberName").value = "";
  document.getElementById("memberMessage").textContent = "";

  setTimeout(() => {
    document.getElementById("memberName").focus();
  }, 100);
}

function closeAddMember() {
  document
    .getElementById("addMemberModal")
    .classList.add("hidden");
}


// ========================================
// ADD MEMBER
// ========================================

async function addMember() {
  const saveButton =
    document.getElementById("saveMemberBtn");

  // ป้องกัน Double Click
  if (saveButton.disabled) {
    return;
  }

  const name = document
    .getElementById("memberName")
    .value
    .trim();

  const message =
    document.getElementById("memberMessage");

  const tripId =
    localStorage.getItem("currentTripId");

  message.textContent = "";

  if (!name) {
    message.textContent = "กรุณากรอกชื่อสมาชิก";
    return;
  }

  if (!tripId) {
    message.textContent = "ไม่พบข้อมูลทริป";
    return;
  }

  // ========================================
// CHECK DUPLICATE MEMBER NAME
// ========================================

const { data: existingMembers, error: checkError } =
  await supabaseClient
    .from("trip_members")
    .select("name")
    .eq("trip_id", tripId);

if (checkError) {
  console.error(
    "Check duplicate member error:",
    checkError
  );

  showToast(
    "ไม่สามารถตรวจสอบรายชื่อสมาชิกได้ กรุณาลองใหม่",
    "ตรวจสอบข้อมูลไม่สำเร็จ",
    "error"
  );

  return;
}

const normalizedNewName =
  name.trim().toLocaleLowerCase();

const duplicateMember =
  existingMembers.some((member) =>
    member.name
      .trim()
      .toLocaleLowerCase() === normalizedNewName
  );

if (duplicateMember) {
  message.textContent =
    `มีสมาชิกชื่อ "${name}" อยู่ในทริปนี้แล้ว`;

  showToast(
    `มีสมาชิกชื่อ "${name}" อยู่แล้ว`,
    "ชื่อสมาชิกซ้ำ",
    "error"
  );

  return;
}

// ========================================
// START LOADING
// ========================================

const loadingStartTime = Date.now();

saveButton.disabled = true;

saveButton.innerHTML = `
  <span class="btn-spinner"></span>
  <span>กำลังเพิ่ม...</span>
`;

saveButton.classList.add("is-loading");

  const { error } = await supabaseClient
    .from("trip_members")
    .insert({
      trip_id: tripId,
      name
    });

  if (error) {
  console.error(
    "Add member error:",
    error
  );

  message.textContent =
    "เพิ่มสมาชิกไม่สำเร็จ";

  showToast(
    error.message ||
      "ไม่สามารถเพิ่มสมาชิกได้",
    "เพิ่มสมาชิกไม่สำเร็จ",
    "error"
  );

  resetSaveMemberButton();

  return;
}

  const elapsed =
  Date.now() - loadingStartTime;

const minimumLoadingTime = 500;

if (elapsed < minimumLoadingTime) {
  await new Promise((resolve) =>
    setTimeout(
      resolve,
      minimumLoadingTime - elapsed
    )
  );
}

resetSaveMemberButton();

closeAddMember();

await loadMembers(tripId);

showToast(
  "เพิ่มสมาชิกเรียบร้อยแล้ว"
);

}


// ========================================
// LOAD MEMBERS
// ========================================

async function loadMembers(tripId) {
  const memberList =
    document.getElementById("memberList");

  const memberCount =
    document.getElementById("memberCount");

  if (!memberList || !memberCount) {
    console.error(
      "ไม่พบ memberList หรือ memberCount ใน index.html"
    );
    return;
  }

  memberList.innerHTML = `
    <div class="section-empty">
      <h3>กำลังโหลดสมาชิก...</h3>
    </div>
  `;

  const { data, error } = await supabaseClient
    .from("trip_members")
    .select("*")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Load members error:", error);

    memberList.innerHTML = `
      <div class="section-empty">
        <h3>ไม่สามารถโหลดสมาชิกได้</h3>
        <p>${escapeHtml(error.message)}</p>
      </div>
    `;

    return;
  }

  memberCount.textContent = `${data.length} คน`;

  if (data.length === 0) {
    memberList.innerHTML = `
      <div class="section-empty">
        <div>👥</div>
        <h3>ยังไม่มีสมาชิก</h3>
        <p>
          เพิ่มเพื่อนที่ร่วมทริปนี้ก่อนเริ่มบันทึกค่าใช้จ่าย
        </p>
      </div>
    `;

    return;
  }

  memberList.innerHTML = data
    .map((member) => {
      const initial =
        member.name?.charAt(0).toUpperCase() || "?";

      return `
        <div class="member-item">

          <div class="member-avatar">
            ${escapeHtml(initial)}
          </div>

          <div class="member-info">
            <strong>
              ${escapeHtml(member.name)}
            </strong>
          </div>

          <button
            type="button"
            class="edit-member-btn"
            onclick="openRenameMember(
              '${member.id}',
              '${escapeJsString(member.name)}'
            )"
          >
            ✏️ แก้ไข
          </button>

          <button
            type="button"
            class="delete-member-btn"
            onclick="deleteMember(
              '${member.id}',
              '${escapeJsString(member.name)}'
            )"
          >
            🗑 ลบ
          </button>

        </div>
      `;
    })
    .join("");

}

// ========================================
// HELPER FUNCTIONS
// ========================================

function formatDate(dateString) {
  if (!dateString) {
    return "-";
  }

  const date =
    new Date(dateString + "T00:00:00");

  return date.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


// ========================================
// RESTORE SESSION
// ========================================

async function checkSession() {
  const {
    data: { session },
    error
  } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Session error:", error);
    return;
  }

  if (session?.user) {
    showMainApp(session.user);
  }
}

checkSession();

// ========================================
// ADD EXPENSE MODAL
// ========================================

async function showAddExpense() {
  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    return;
  }

  // ========================================
  // LOAD TRIP DATES
  // ========================================

  const {
    data: trip,
    error: tripError
  } = await supabaseClient
    .from("trips")
    .select("start_date, end_date")
    .eq("id", tripId)
    .single();

  if (tripError) {
    console.error(
      "Load trip dates error:",
      tripError
    );

    showToast(
      "ไม่สามารถโหลดช่วงวันที่ของทริปได้",
      "โหลดข้อมูลไม่สำเร็จ",
      "error"
    );

    return;
  }

  // ========================================
  // DATE PICKER LIMIT
  // ========================================

  const dateInput =
    document.getElementById("expenseDate");

  if (trip.start_date) {
    dateInput.min = trip.start_date;
  } else {
    dateInput.removeAttribute("min");
  }

  if (trip.end_date) {
    dateInput.max = trip.end_date;
  } else {
    dateInput.removeAttribute("max");
  }

  // ========================================
  // LOAD MEMBERS
  // ========================================

  const {
    data: members,
    error
  } = await supabaseClient
    .from("trip_members")
    .select("*")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(
      "Load expense members error:",
      error
    );

    showToast(
      "ไม่สามารถโหลดรายชื่อสมาชิกได้ กรุณาลองใหม่",
      "โหลดข้อมูลไม่สำเร็จ",
      "error"
    );

    return;
  }

  if (!members || members.length === 0) {
    alert(
      "กรุณาเพิ่มสมาชิกในทริปก่อนเพิ่มค่าใช้จ่าย"
    );

    return;
  }

  resetSaveExpenseButton();

  // ========================================
  // RESET FORM
  // ========================================

  document.getElementById(
    "expenseMessage"
  ).textContent = "";

  document.getElementById(
    "expenseTitle"
  ).value = "";

  document.getElementById(
    "expenseAmount"
  ).value = "";

  document.getElementById(
    "expenseNote"
  ).value = "";

  // ========================================
  // DEFAULT EXPENSE DATE
  // ========================================

  const today =
    new Date().toISOString().split("T")[0];

  const todayIsInTrip =
    (!trip.start_date || today >= trip.start_date) &&
    (!trip.end_date || today <= trip.end_date);

  if (todayIsInTrip) {
    dateInput.value = today;
  } else {
    dateInput.value =
      trip.start_date || "";
  }

  // ========================================
  // PAID BY
  // ========================================

  const paidBy =
    document.getElementById("expensePaidBy");

  paidBy.innerHTML = members
    .map((member) => {
      return `
        <option value="${member.id}">
          ${escapeHtml(member.name)}
        </option>
      `;
    })
    .join("");

  // ========================================
  // SPLIT MEMBERS
  // ========================================

  const splitMembers =
    document.getElementById(
      "expenseSplitMembers"
    );

  splitMembers.innerHTML = members
    .map((member) => {
      return `
        <label class="split-member-item">
          <input
            type="checkbox"
            class="split-member-checkbox"
            value="${member.id}"
            checked
            onchange="updateSplitPreview()"
          >

          <span>
            ${escapeHtml(member.name)}
          </span>
        </label>
      `;
    })
    .join("");

  document
    .getElementById("expenseAmount")
    .oninput = updateSplitPreview;

  updateSplitPreview();

  // ========================================
  // OPEN MODAL
  // ========================================

  document
    .getElementById("addExpenseModal")
    .classList.remove("hidden");
}

function closeAddExpense() {
  document
    .getElementById("addExpenseModal")
    .classList.add("hidden");

  resetSaveExpenseButton();
}

// ========================================
// SPLIT PREVIEW
// ========================================

function updateSplitPreview() {
  const amount =
    Number(document.getElementById("expenseAmount").value);

  const selected =
    document.querySelectorAll(
      ".split-member-checkbox:checked"
    );

  const preview =
    document.getElementById("splitPreview");

  if (!amount || selected.length === 0) {
    preview.textContent = "";
    return;
  }

  const perPerson =
    amount / selected.length;

  preview.textContent =
    `หาร ${selected.length} คน • คนละ ${perPerson.toFixed(2)}`;
}


// ========================================
// ADD EXPENSE
// ========================================

async function addExpense() {
  const tripId =
    localStorage.getItem("currentTripId");
  
  const saveButton =
    document.getElementById("saveExpenseBtn");

  // ป้องกันการกดซ้ำ
  if (saveButton.disabled) {
    return;
  }

  const title =
    document.getElementById("expenseTitle").value.trim();

  const rawAmount =
    document.getElementById("expenseAmount").value;

  const amountValidation =
    validateExpenseAmount(rawAmount);

  const amount =
    amountValidation.valid
      ? amountValidation.amount
      : 0;

  const expenseDate =
    document.getElementById("expenseDate").value;

  const category =
    document.getElementById("expenseCategory").value;

  const paidBy =
    document.getElementById("expensePaidBy").value;

  const note =
    document.getElementById("expenseNote").value.trim();

  const message =
    document.getElementById("expenseMessage");

  const selectedMembers = [
    ...document.querySelectorAll(
      ".split-member-checkbox:checked"
    )
  ];

  message.textContent = "";

  if (!title) {
    message.textContent = "กรุณากรอกรายการ";
    return;
  }

  if (!amountValidation.valid) {
    message.textContent =
      amountValidation.message;

    showToast(
      amountValidation.message,
      "จำนวนเงินไม่ถูกต้อง",
      "error"
    );

    return;
  }

  const dateValidation =
    await validateExpenseDate(
      tripId,
      expenseDate
    );

  if (!dateValidation.valid) {
    message.textContent =
      dateValidation.message;

    showToast(
      dateValidation.message,
      dateValidation.systemError
        ? "ตรวจสอบวันที่ไม่สำเร็จ"
        : "วันที่ไม่ถูกต้อง",
      "error"
    );

    return;
  }

  if (!paidBy) {
    message.textContent = "กรุณาเลือกผู้จ่าย";
    return;
  }

  if (selectedMembers.length === 0) {
    message.textContent =
      "กรุณาเลือกสมาชิกที่ต้องหารอย่างน้อย 1 คน";
    return;
  }

// ========================================
// START LOADING
// ========================================

  const loadingStartTime = Date.now();
    saveButton.disabled = true;
    saveButton.innerHTML = `
      <span class="btn-spinner"></span>
      <span>กำลังบันทึก...</span>
    `;
    saveButton.classList.add("is-loading");
  
  // ========================================
// CALCULATE SPLITS
// ========================================

const totalCents =
  Math.round(amount * 100);

const baseCents =
  Math.floor(
    totalCents / selectedMembers.length
  );

let remainder =
  totalCents -
  baseCents * selectedMembers.length;

const newSplits =
  selectedMembers.map((checkbox) => {
    let cents = baseCents;

    if (remainder > 0) {
      cents += 1;
      remainder -= 1;
    }

    return {
      member_id: checkbox.value,
      amount: cents / 100
    };
  });


// ========================================
// RPC TRANSACTION
// ========================================

const {
  data: createdExpense,
  error: rpcError
} = await supabaseClient.rpc(
  "create_expense_with_splits",
  {
    p_trip_id: tripId,
    p_title: title,
    p_amount: amount,
    p_paid_by: paidBy,
    p_expense_date: expenseDate,
    p_category: category,
    p_note: note || null,
    p_splits: newSplits
  }
);

if (rpcError) {
  console.error(
    "Create expense transaction error:",
    rpcError
  );

  message.textContent =
    "เพิ่มค่าใช้จ่ายไม่สำเร็จ";

  showToast(
    rpcError.message ||
      "ไม่สามารถเพิ่มค่าใช้จ่ายได้ กรุณาลองใหม่",
    "เพิ่มค่าใช้จ่ายไม่สำเร็จ",
    "error"
  );

  resetSaveExpenseButton();

  return;
}

  const elapsed =
  Date.now() - loadingStartTime;

  const minimumLoadingTime = 500;

  if (elapsed < minimumLoadingTime) {
    await new Promise((resolve) =>
      setTimeout(
        resolve,
        minimumLoadingTime - elapsed
      )
    );
  }

  resetSaveExpenseButton();
  closeAddExpense();

  await loadExpenses(tripId);
  await calculateSettlements(tripId);
  await loadCategoryBreakdown(tripId);

  showToast(
  "เพิ่มค่าใช้จ่ายเรียบร้อยแล้ว"
);

}

async function loadExpenses(tripId) {
  const expenseList =
    document.getElementById("expenseList");

  const expenseCount =
    document.getElementById("expenseCount");

  const totalExpense =
    document.getElementById("totalExpense");

  const { data, error } = await supabaseClient
    .from("expenses")
    .select(`
      *,
      payer:trip_members!expenses_paid_by_fkey (
        name
      )
    `)
    .eq("trip_id", tripId)
    .order("expense_date", { ascending: false });

  if (error) {
    console.error("Load expenses error:", error);
    return;
  }

  const total = data.reduce(
    (sum, expense) =>
      sum + Number(expense.amount),
    0
  );

  totalExpense.textContent =
    `${total.toLocaleString("th-TH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })} บาท`;

  expenseCount.textContent =
    `${data.length} รายการ`;

  if (data.length === 0) {
    expenseList.innerHTML = `
      <div class="section-empty">
        <div>🧾</div>
        <h3>ยังไม่มีค่าใช้จ่าย</h3>
        <p>เพิ่มรายการแรกของทริปนี้</p>
      </div>
    `;

    return;
  }

  expenseList.innerHTML = data
  .map((expense) => `
    <div class="expense-item">

      <div class="expense-main">
        <strong>
          ${escapeHtml(expense.title)}
        </strong>

        <p>
          จ่ายโดย
          ${escapeHtml(expense.payer?.name || "-")}
          •
          ${formatDate(expense.expense_date)}
        </p>
      </div>

      <div class="expense-actions">

        <strong class="expense-amount">
          ${Number(expense.amount).toLocaleString("th-TH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}
          บาท
        </strong>

        <button
          type="button"
          class="edit-expense-btn"
          onclick="openEditExpense('${expense.id}'
          )"
        >
          ✏️ แก้ไข
        </button>

        <button
          type="button"
          class="delete-expense-btn"
          onclick="deleteExpense(
            '${expense.id}',
            '${escapeJsString(expense.title)}'
          )"
        >
          🗑 ลบ
        </button>

      </div>

    </div>
  `)
  .join("");
}

async function calculateSettlements(tripId) {
  const settlementList =
    document.getElementById("settlementList");

  if (!settlementList) {
    console.error("settlementList not found");
    return;
  }

  const { data: members, error: memberError } =
    await supabaseClient
      .from("trip_members")
      .select("*")
      .eq("trip_id", tripId);

  if (memberError) {
    console.error(memberError);
    return;
  }

  const { data: expenses, error: expenseError } =
    await supabaseClient
      .from("expenses")
      .select("id, amount, paid_by")
      .eq("trip_id", tripId);

  if (expenseError) {
    console.error(expenseError);
    return;
  }

  if (!expenses || expenses.length === 0) {
    updateSettlementSummary([]);
    showNoSettlements();
    return;
  }

  const expenseIds = expenses.map(
    expense => expense.id
  );

  const { data: splits, error: splitError } =
    await supabaseClient
      .from("expense_splits")
      .select("expense_id, member_id, amount")
      .in("expense_id", expenseIds);

  if (splitError) {
    console.error(splitError);
    return;
  }

  const {
  data: completedSettlements,
  error: settlementError
} = await supabaseClient
  .from("settlements")
  .select("from_member, to_member, amount")
  .eq("trip_id", tripId);

if (settlementError) {
  console.error(
    "Load settlements error:",
    settlementError
  );
  return;
}

  // Balance ของแต่ละคน เก็บเป็นหน่วยสตางค์
  const balances = {};

  members.forEach(member => {
    balances[member.id] = 0;
  });

  // เงินที่แต่ละคนจ่ายออก
  expenses.forEach(expense => {
    const cents =
      Math.round(Number(expense.amount) * 100);

    balances[expense.paid_by] += cents;
  });

  // ลบส่วนที่แต่ละคนต้องรับผิดชอบ
  splits.forEach(split => {
    const cents =
      Math.round(Number(split.amount) * 100);

    balances[split.member_id] -= cents;
  });

  // ========================================
// APPLY COMPLETED SETTLEMENTS
// ========================================

completedSettlements.forEach(settlement => {
  const cents =
    Math.round(
      Number(settlement.amount) * 100
    );

  // คนที่จ่ายหนี้ มี Balance เพิ่มขึ้น
  balances[settlement.from_member] += cents;

  // คนที่ได้รับเงิน Balance ลดลง
  balances[settlement.to_member] -= cents;
});

  const memberMap =
    Object.fromEntries(
      members.map(member => [
        member.id,
        member.name
      ])
    );

  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(
    ([memberId, balance]) => {

      if (balance > 0) {
        creditors.push({
          memberId,
          amount: balance
        });
      }

      if (balance < 0) {
        debtors.push({
          memberId,
          amount: Math.abs(balance)
        });
      }

    }
  );

  const payments = [];

  let creditorIndex = 0;
  let debtorIndex = 0;

  while (
    creditorIndex < creditors.length &&
    debtorIndex < debtors.length
  ) {
    const creditor =
      creditors[creditorIndex];

    const debtor =
      debtors[debtorIndex];

    const payment =
      Math.min(
        creditor.amount,
        debtor.amount
      );

    payments.push({
      from: debtor.memberId,
      to: creditor.memberId,
      amount: payment
    });

    creditor.amount -= payment;
    debtor.amount -= payment;

    if (creditor.amount === 0) {
      creditorIndex++;
    }

    if (debtor.amount === 0) {
      debtorIndex++;
    }
  }

  updateSettlementSummary(payments);

  if (payments.length === 0) {
    showNoSettlements();
    return;
  }

  settlementList.innerHTML = payments
    .map(payment => {

      const amount =
        (payment.amount / 100)
        .toLocaleString("th-TH", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });

      return `
        <div class="settlement-item">

          <div class="settlement-route">

          <strong>
            ${escapeHtml(memberMap[payment.from])}
          </strong>

          <span>→</span>

          <strong>
            ${escapeHtml(memberMap[payment.to])}
          </strong>

        </div>

        <div class="settlement-right">

          <div class="settlement-amount">
            ${amount} บาท
          </div>

          <button
            type="button"
            class="settle-btn"
            onclick="markAsSettled(
              '${payment.from}',
              '${payment.to}',
              ${payment.amount / 100},
              this
            )"
          >
            ✓ ชำระแล้ว
          </button>

        </div>

      </div>
    `;

    })
    .join("");
}

function showNoSettlements() {
  const settlementList =
    document.getElementById("settlementList");

  settlementList.innerHTML = `
    <div class="section-empty">
      <div>✅</div>
      <h3>ยังไม่มียอดที่ต้องเคลียร์</h3>
      <p>ทุกคนไม่มียอดค้างชำระในขณะนี้</p>
    </div>
  `;
}

async function markAsSettled(
  fromMember,
  toMember,
  amount,
  button
) {
  if (!button) {
    return;
  }

  if (button.disabled) {
    return;
  }

  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    alert("ไม่พบข้อมูลทริป");
    return;
  }

  const confirmed = confirm(
    `ยืนยันว่าชำระ ${amount.toFixed(2)} บาทแล้ว?`
  );

  if (!confirmed) {
    return;
  }

  // ========================================
// START LOADING
// ========================================

const loadingStartTime = Date.now();

button.disabled = true;

button.innerHTML = `
  <span class="btn-spinner settle-spinner"></span>
  <span>กำลังบันทึก...</span>
`;

button.classList.add("is-loading");

  const { error } = await supabaseClient
    .from("settlements")
    .insert({
      trip_id: tripId,
      from_member: fromMember,
      to_member: toMember,
      amount: amount
    });

  if (error) {
    console.error(
      "Settlement error:",
      error
    );

    showToast(
      error.message ||
        "ไม่สามารถบันทึกการชำระเงินได้",
      "บันทึกการชำระไม่สำเร็จ",
      "error"
    );

    resetSettleButton(button);
    return;
  }

  const elapsed =
    Date.now() - loadingStartTime;

  const minimumLoadingTime = 500;

  if (elapsed < minimumLoadingTime) {
    await new Promise((resolve) =>
      setTimeout(
        resolve,
        minimumLoadingTime - elapsed
      )
    );
  }

  await calculateSettlements(tripId);
  await loadSettlementHistory(tripId);

  showToast(
  "บันทึกการชำระเงินเรียบร้อยแล้ว"
);
}

async function loadSettlementHistory(tripId) {
  const history =
    document.getElementById("settlementHistory");

  const section =
    document.getElementById("settlementHistorySection");

  if (!history || !section) {
    console.error("Settlement history elements not found");
    return;
  }

  const { data, error } = await supabaseClient
    .from("settlements")
    .select(`
      id,
      amount,
      settled_at,
      from_member,
      to_member
    `)
    .eq("trip_id", tripId)
    .order("settled_at", { ascending: false });

  if (error) {
    console.error(
      "Load settlement history error:",
      error
    );
    return;
  }

  if (!data || data.length === 0) {
    section.classList.add("hidden");
    history.innerHTML = "";
    return;
  }

  const { data: members, error: memberError } =
    await supabaseClient
      .from("trip_members")
      .select("id, name")
      .eq("trip_id", tripId);

  if (memberError) {
    console.error(
      "Load settlement members error:",
      memberError
    );
    return;
  }

  const memberMap = Object.fromEntries(
    members.map(member => [
      member.id,
      member.name
    ])
  );

  section.classList.remove("hidden");

  history.innerHTML = data
    .map((settlement) => {

      const amount =
        Number(settlement.amount)
          .toLocaleString("th-TH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          });

      const date =
        new Date(settlement.settled_at)
          .toLocaleDateString("th-TH", {
            day: "numeric",
            month: "short",
            year: "numeric"
          });

      return `
        <div class="settlement-history-item">

          <div class="history-status">
            ✓
          </div>

          <div class="history-info">

            <strong>
              ${escapeHtml(
                memberMap[settlement.from_member] || "-"
              )}
              →
              ${escapeHtml(
                memberMap[settlement.to_member] || "-"
              )}
            </strong>

            <p>
              ${amount} บาท • ${date}
            </p>

          </div>

          <button
            type="button"
            class="undo-settlement-btn"
            onclick="undoSettlement(
              '${settlement.id}',
            this
          )"
        >
          ↩ ยกเลิก
        </button>

        </div>
      `;
    })
    .join("");
}

async function undoSettlement(
  settlementId,
  button
) {
  if (!button) {
    return;
  }

  // ป้องกัน Double Click
  if (button.disabled) {
    return;
  }
  
  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    return;
  }

  const confirmed = confirm(
    "ต้องการยกเลิกการชำระรายการนี้ใช่หรือไม่?"
  );

  if (!confirmed) {
    return;
  }

  // ========================================
// START LOADING
// ========================================

const loadingStartTime = Date.now();

button.disabled = true;

button.innerHTML = `
  <span class="btn-spinner undo-spinner"></span>
  <span>กำลังยกเลิก...</span>
`;

button.classList.add("is-loading");

  const { error } = await supabaseClient
    .from("settlements")
    .delete()
    .eq("id", settlementId);

  if (error) {
    console.error(
      "Undo settlement error:",
      error
    );

    showToast(
      error.message ||
        "ไม่สามารถยกเลิกการชำระได้",
      "ยกเลิกไม่สำเร็จ",
      "error"
    );

    resetUndoSettlementButton(button);
    return;
  }

  const elapsed =
    Date.now() - loadingStartTime;

  const minimumLoadingTime = 500;

  if (elapsed < minimumLoadingTime) {
    await new Promise((resolve) =>
      setTimeout(
        resolve,
        minimumLoadingTime - elapsed
      )
    );
  }

  await calculateSettlements(tripId);
  await loadSettlementHistory(tripId);

  showToast(
  "ยกเลิกการชำระเรียบร้อยแล้ว",
  "คืนรายการแล้ว"
);
}

function escapeJsString(value) {
  return String(value ?? "")
    .replaceAll("\\", "\\\\")
    .replaceAll("'", "\\'");
}

async function deleteExpense(expenseId, expenseTitle) {
  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    alert("ไม่พบข้อมูลทริป");
    return;
  }

  // เช็กก่อนว่าทริปนี้มีรายการชำระเงินแล้วหรือยัง
  const {
    data: settlements,
    error: settlementError
  } = await supabaseClient
    .from("settlements")
    .select("id")
    .eq("trip_id", tripId)
    .limit(1);

  if (settlementError) {
    console.error(
      "Check settlement error:",
      settlementError
    );

    alert(
      "ไม่สามารถตรวจสอบข้อมูลการชำระเงินได้ กรุณาลองใหม่"
    );

    return;
  }

  // มี Settlement อยู่ = ยังไม่อนุญาตให้ลบ Expense
  if (settlements && settlements.length > 0) {
    alert(
      "ไม่สามารถลบค่าใช้จ่ายได้\n\n" +
      "ทริปนี้มีรายการที่ชำระเงินแล้ว\n" +
      "กรุณายกเลิกการชำระใน \"ประวัติการชำระ\" ก่อน"
    );

    return;
  }

  // ยืนยันการลบ
  const confirmed = confirm(
    `ต้องการลบ "${expenseTitle}" ใช่หรือไม่?\n\n` +
    "รายการหารค่าใช้จ่ายที่เกี่ยวข้องจะถูกลบด้วย " +
    "และระบบจะคำนวณยอดใหม่"
  );

  if (!confirmed) {
    return;
  }

  // ลบ Expense
  const { error } = await supabaseClient
    .from("expenses")
    .delete()
    .eq("id", expenseId)
    .eq("trip_id", tripId);

  if (error) {
    console.error(
      "Delete expense error:",
      error
    );

    alert(
      "ลบค่าใช้จ่ายไม่สำเร็จ: " +
      error.message
    );

    return;
  }

  // โหลดข้อมูลใหม่
  await loadExpenses(tripId);
  await loadCategoryBreakdown(tripId);
  await calculateSettlements(tripId);
  await loadSettlementHistory(tripId);

  showToast(
  "ลบค่าใช้จ่ายเรียบร้อยแล้ว"
);
}

async function openEditExpense(expenseId) {
  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    alert("ไม่พบข้อมูลทริป");
    return;
  }

  // ตรวจสอบว่ามีรายการชำระแล้วหรือไม่
  const {
    data: settlements,
    error: settlementError
  } = await supabaseClient
    .from("settlements")
    .select("id")
    .eq("trip_id", tripId)
    .limit(1);

  if (settlementError) {
    console.error(
      "Check settlement error:",
      settlementError
    );

    alert("ไม่สามารถตรวจสอบข้อมูลการชำระเงินได้");
    return;
  }

  if (settlements && settlements.length > 0) {
    alert(
      "ไม่สามารถแก้ไขค่าใช้จ่ายได้\n\n" +
      "ทริปนี้มีรายการที่ชำระเงินแล้ว\n" +
      "กรุณายกเลิกการชำระใน \"ประวัติการชำระ\" ก่อน"
    );

    return;
  }

  // โหลด Expense เดิม
  const {
    data: expense,
    error: expenseError
  } = await supabaseClient
    .from("expenses")
    .select("*")
    .eq("id", expenseId)
    .eq("trip_id", tripId)
    .single();

  if (expenseError) {
    console.error(
      "Load expense error:",
      expenseError
    );

    alert(
      "ไม่สามารถโหลดข้อมูลค่าใช้จ่ายได้: " +
      expenseError.message
    );

    return;
  }

  // ========================================
  // LOAD TRIP DATE RANGE
  // ========================================

const {
  data: tripDates,
  error: tripDatesError
} = await supabaseClient
  .from("trips")
  .select("start_date, end_date")
  .eq("id", tripId)
  .single();

if (tripDatesError) {
  console.error(
    "Load trip dates for edit error:",
    tripDatesError
  );

  showToast(
    "ไม่สามารถโหลดช่วงวันที่ของทริปได้",
    "โหลดข้อมูลไม่สำเร็จ",
    "error"
  );

  return;
}

  // โหลดสมาชิก
  const {
    data: members,
    error: memberError
  } = await supabaseClient
    .from("trip_members")
    .select("*")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });

  if (memberError) {
    console.error(
      "Load members error:",
      memberError
    );

    return;
  }

  // โหลด Split เดิม
  const {
    data: splits,
    error: splitError
  } = await supabaseClient
    .from("expense_splits")
    .select("*")
    .eq("expense_id", expenseId);

  if (splitError) {
    console.error(
      "Load splits error:",
      splitError
    );

    return;
  }

  const selectedMemberIds =
    new Set(splits.map((split) => split.member_id));

  // เติมข้อมูลเดิมลงฟอร์ม
  document.getElementById("editExpenseId").value =
    expense.id;

  document.getElementById("editExpenseTitle").value =
    expense.title;

  document.getElementById("editExpenseAmount").value =
    expense.amount;

  const editDateInput =
  document.getElementById("editExpenseDate");

  editDateInput.value =
    expense.expense_date;

  if (tripDates.start_date) {
    editDateInput.min =
      tripDates.start_date;
  } else {
    editDateInput.removeAttribute("min");
  }

  if (tripDates.end_date) {
    editDateInput.max =
      tripDates.end_date;
  } else {
    editDateInput.removeAttribute("max");
  }

  document.getElementById("editExpenseCategory").value =
    expense.category || "Other";

  document.getElementById("editExpenseNote").value =
    expense.note || "";

  document.getElementById("editExpenseMessage").textContent =
    "";

  // สร้างตัวเลือกผู้จ่าย
  document.getElementById("editExpensePaidBy").innerHTML =
    members
      .map((member) => {
        const selected =
          member.id === expense.paid_by
            ? "selected"
            : "";

        return `
          <option value="${member.id}" ${selected}>
            ${escapeHtml(member.name)}
          </option>
        `;
      })
      .join("");

  // สร้าง Checkbox คนร่วมหาร
  document.getElementById(
    "editExpenseSplitMembers"
  ).innerHTML = members
    .map((member) => {
      const checked =
        selectedMemberIds.has(member.id)
          ? "checked"
          : "";

      return `
        <label class="split-member-item">
          <input
            type="checkbox"
            class="edit-split-checkbox"
            value="${member.id}"
            ${checked}
            onchange="updateEditSplitPreview()"
          >

          <span>${escapeHtml(member.name)}</span>
        </label>
      `;
    })
    .join("");

  document.getElementById(
    "editExpenseAmount"
  ).oninput = updateEditSplitPreview;

  updateEditSplitPreview();

  // เปิด Modal
  const editModal =
    document.getElementById("editExpenseModal");

  if (!editModal) {
    console.error(
      "ERROR: editExpenseModal not found in index.html"
    );

    alert("ไม่พบหน้าต่างแก้ไขค่าใช้จ่ายใน index.html");
    return;
  }

  resetSaveEditExpenseButton();

  editModal.classList.remove("hidden");
}


function closeEditExpense() {
  document
    .getElementById("editExpenseModal")
    .classList.add("hidden");
}


function updateEditSplitPreview() {
  const amount =
    Number(
      document.getElementById(
        "editExpenseAmount"
      ).value
    );

  const selected =
    document.querySelectorAll(
      ".edit-split-checkbox:checked"
    );

  const preview =
    document.getElementById(
      "editSplitPreview"
    );

  if (!amount || selected.length === 0) {
    preview.textContent = "";
    return;
  }

  const perPerson =
    amount / selected.length;

  preview.textContent =
    `หาร ${selected.length} คน • ` +
    `คนละ ${perPerson.toFixed(2)}`;
}

async function saveEditExpense() {
  const saveButton =
    document.getElementById("saveEditExpenseBtn");

  // ป้องกันการกดซ้ำ
  if (saveButton.disabled) {
    return;
  }

  const tripId =
    localStorage.getItem("currentTripId");

  const expenseId =
    document.getElementById("editExpenseId").value;

  const title =
    document
      .getElementById("editExpenseTitle")
      .value
      .trim();

  const rawAmount =
    document.getElementById(
      "editExpenseAmount"
    ).value;

  const amountValidation =
    validateExpenseAmount(rawAmount);

  const amount =
    amountValidation.valid
      ? amountValidation.amount
      : 0;

  const expenseDate =
    document.getElementById(
      "editExpenseDate"
    ).value;

  const category =
    document.getElementById(
      "editExpenseCategory"
    ).value;

  const paidBy =
    document.getElementById(
      "editExpensePaidBy"
    ).value;

  const note =
    document
      .getElementById("editExpenseNote")
      .value
      .trim();

  const message =
    document.getElementById(
      "editExpenseMessage"
    );

  const selectedMembers = [
    ...document.querySelectorAll(
      ".edit-split-checkbox:checked"
    )
  ];

  message.textContent = "";

  if (!title) {
    message.textContent = "กรุณากรอกรายการ";
    return;
  }

  if (!amountValidation.valid) {
    message.textContent =
      amountValidation.message;

    showToast(
      amountValidation.message,
      "จำนวนเงินไม่ถูกต้อง",
      "error"
    );

    return;
  }

  const dateValidation =
    await validateExpenseDate(
      tripId,
      expenseDate
    );

  if (!dateValidation.valid) {
    message.textContent =
      dateValidation.message;

    showToast(
      dateValidation.message,
      dateValidation.systemError
        ? "ตรวจสอบวันที่ไม่สำเร็จ"
        : "วันที่ไม่ถูกต้อง",
      "error"
    );

    return;
  }

  if (!paidBy) {
    message.textContent = "กรุณาเลือกผู้จ่าย";
    return;
  }

  if (selectedMembers.length === 0) {
    message.textContent =
      "กรุณาเลือกคนที่ต้องหารอย่างน้อย 1 คน";
    return;
  }

// ========================================
// START LOADING
// ========================================

  const loadingStartTime = Date.now();

  saveButton.disabled = true;

  saveButton.innerHTML = `
    <span class="btn-spinner"></span>
    <span>กำลังบันทึก...</span>
  `;

  saveButton.classList.add("is-loading");

  // ========================================
// CALCULATE NEW SPLITS
// ========================================

const totalCents =
  Math.round(amount * 100);

const baseCents =
  Math.floor(
    totalCents / selectedMembers.length
  );

let remainder =
  totalCents -
  baseCents * selectedMembers.length;

const newSplits =
  selectedMembers.map((checkbox) => {
    let cents = baseCents;

    if (remainder > 0) {
      cents += 1;
      remainder -= 1;
    }

    return {
      member_id: checkbox.value,
      amount: cents / 100
    };
  });


// ========================================
// RPC TRANSACTION
// ========================================

const {
  data: updatedExpense,
  error: rpcError
} = await supabaseClient.rpc(
  "update_expense_with_splits",
  {
    p_expense_id: expenseId,
    p_title: title,
    p_amount: amount,
    p_paid_by: paidBy,
    p_expense_date: expenseDate,
    p_category: category,
    p_note: note || null,
    p_splits: newSplits
  }
);

if (rpcError) {
  console.error(
    "Update expense transaction error:",
    rpcError
  );

  message.textContent =
    "แก้ไขค่าใช้จ่ายไม่สำเร็จ";

  showToast(
    rpcError.message ||
      "ไม่สามารถแก้ไขค่าใช้จ่ายได้ กรุณาลองใหม่",
    "แก้ไขไม่สำเร็จ",
    "error"
  );

  resetSaveEditExpenseButton();

  return;
}

  const elapsed =
    Date.now() - loadingStartTime;

  const minimumLoadingTime = 500;

  if (elapsed < minimumLoadingTime) {
    await new Promise((resolve) =>
      setTimeout(
        resolve,
        minimumLoadingTime - elapsed
    )
  );
}

resetSaveEditExpenseButton();

closeEditExpense();

await loadExpenses(tripId);
await loadCategoryBreakdown(tripId);
await calculateSettlements(tripId);

showToast(
  "แก้ไขค่าใช้จ่ายเรียบร้อยแล้ว"
);

}

function openRenameMember(memberId, memberName) {
  resetSaveRenameMemberButton();

  document.getElementById("renameMemberId").value =
    memberId;

  document.getElementById("renameMemberName").value =
    memberName;

  document.getElementById(
    "renameMemberMessage"
  ).textContent = "";

  document
    .getElementById("renameMemberModal")
    .classList.remove("hidden");

  setTimeout(() => {
    const input =
      document.getElementById("renameMemberName");

    input.focus();
    input.select();
  }, 100);
}


function closeRenameMember() {
  document
    .getElementById("renameMemberModal")
    .classList.add("hidden");
}

async function saveRenameMember() {
  const saveButton =
    document.getElementById("saveRenameMemberBtn");

  // ป้องกันกดซ้ำ
  if (saveButton.disabled) {
    return;
  }

  const tripId =
    localStorage.getItem("currentTripId");

  const memberId =
    document.getElementById(
      "renameMemberId"
    ).value;

  const newName =
    document
      .getElementById("renameMemberName")
      .value
      .trim();

  const message =
    document.getElementById(
      "renameMemberMessage"
    );

  message.textContent = "";

  if (!tripId || !memberId) {
    message.textContent =
      "ไม่พบข้อมูลสมาชิกหรือทริป";
    return;
  }

  if (!newName) {
    message.textContent =
      "กรุณากรอกชื่อสมาชิก";
    return;
  }

  if (newName.length > 50) {
    message.textContent =
      "ชื่อสมาชิกต้องไม่เกิน 50 ตัวอักษร";
    return;
  }

// ========================================
// CHECK DUPLICATE MEMBER NAME
// ========================================

const {
  data: existingMembers,
  error: checkError
} = await supabaseClient
  .from("trip_members")
  .select("id, name")
  .eq("trip_id", tripId);

if (checkError) {
  console.error(
    "Check duplicate member error:",
    checkError
  );

  message.textContent =
    "ไม่สามารถตรวจสอบรายชื่อสมาชิกได้";

  showToast(
    "ไม่สามารถตรวจสอบรายชื่อสมาชิกได้ กรุณาลองใหม่",
    "ตรวจสอบข้อมูลไม่สำเร็จ",
    "error"
  );

  return;
}

const normalizedNewName =
  newName
    .trim()
    .toLocaleLowerCase();

const duplicateMember =
  existingMembers.some((member) => {

    // ข้ามสมาชิกที่กำลังแก้เอง
    if (member.id === memberId) {
      return false;
    }

    const normalizedExistingName =
      member.name
        .trim()
        .toLocaleLowerCase();

    return (
      normalizedExistingName ===
      normalizedNewName
    );
  });

if (duplicateMember) {
  message.textContent =
    `มีสมาชิกชื่อ "${newName}" อยู่ในทริปนี้แล้ว`;

  showToast(
    `มีสมาชิกชื่อ "${newName}" อยู่แล้ว`,
    "ชื่อสมาชิกซ้ำ",
    "error"
  );

  return;
}

const loadingStartTime = Date.now();

saveButton.disabled = true;

saveButton.innerHTML = `
  <span class="btn-spinner"></span>
  <span>กำลังบันทึก...</span>
`;

saveButton.classList.add("is-loading");

  const { error } = await supabaseClient
    .from("trip_members")
    .update({
      name: newName
    })
    .eq("id", memberId)
    .eq("trip_id", tripId);

  if (error) {
    console.error(
      "Rename member error:",
      error
    );

    message.textContent =
      "แก้ไขชื่อไม่สำเร็จ";

    showToast(
      error.message ||
        "ไม่สามารถแก้ไขชื่อสมาชิกได้",
      "แก้ไขชื่อไม่สำเร็จ",
      "error"
    );
    
    resetSaveRenameMemberButton();

    return;
  }

  const elapsed =
    Date.now() - loadingStartTime;

  const minimumLoadingTime = 500;

    if (elapsed < minimumLoadingTime) {
      await new Promise((resolve) =>
        setTimeout(
          resolve,
        minimumLoadingTime - elapsed
      )
    );
  }

  resetSaveRenameMemberButton();

  closeRenameMember();

  // Refresh ทุกตำแหน่งที่แสดงชื่อสมาชิก
  await loadMembers(tripId);
  await loadExpenses(tripId);
  await calculateSettlements(tripId);
  await loadSettlementHistory(tripId);

  showToast(
  "แก้ไขชื่อสมาชิกเรียบร้อยแล้ว"
);

}

async function deleteMember(memberId, memberName) {
  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    alert("ไม่พบข้อมูลทริป");
    return;
  }

  // =====================================
  // GUARD 1: เช็กว่าเป็นคนจ่าย Expense ไหม
  // =====================================

  const {
    data: paidExpenses,
    error: paidError
  } = await supabaseClient
    .from("expenses")
    .select("id")
    .eq("trip_id", tripId)
    .eq("paid_by", memberId)
    .limit(1);

  if (paidError) {
    console.error(
      "Check paid expenses error:",
      paidError
    );

    alert("ไม่สามารถตรวจสอบค่าใช้จ่ายได้");
    return;
  }

  if (paidExpenses && paidExpenses.length > 0) {
    alert(
      `ไม่สามารถลบ "${memberName}" ได้\n\n` +
      "สมาชิกคนนี้เป็นผู้จ่ายในรายการค่าใช้จ่ายอยู่\n" +
      "กรุณาแก้ไขหรือลบรายการค่าใช้จ่ายที่เกี่ยวข้องก่อน"
    );

    return;
  }

  // =====================================
  // GUARD 2: เช็ก Expense Split
  // =====================================

  const {
    data: splits,
    error: splitError
  } = await supabaseClient
    .from("expense_splits")
    .select("id")
    .eq("member_id", memberId)
    .limit(1);

  if (splitError) {
    console.error(
      "Check member splits error:",
      splitError
    );

    alert("ไม่สามารถตรวจสอบรายการหารค่าใช้จ่ายได้");
    return;
  }

  if (splits && splits.length > 0) {
    alert(
      `ไม่สามารถลบ "${memberName}" ได้\n\n` +
      "สมาชิกคนนี้อยู่ในรายการหารค่าใช้จ่าย\n" +
      "กรุณาแก้ไขหรือลบรายการค่าใช้จ่ายที่เกี่ยวข้องก่อน"
    );

    return;
  }

  // =====================================
  // GUARD 3: เช็ก Settlement
  // =====================================

  const {
    data: settlementsFrom,
    error: settlementFromError
  } = await supabaseClient
    .from("settlements")
    .select("id")
    .eq("trip_id", tripId)
    .eq("from_member", memberId)
    .limit(1);

  if (settlementFromError) {
    console.error(
      "Check settlement from error:",
      settlementFromError
    );

    alert("ไม่สามารถตรวจสอบข้อมูลการชำระเงินได้");
    return;
  }

  const {
    data: settlementsTo,
    error: settlementToError
  } = await supabaseClient
    .from("settlements")
    .select("id")
    .eq("trip_id", tripId)
    .eq("to_member", memberId)
    .limit(1);

  if (settlementToError) {
    console.error(
      "Check settlement to error:",
      settlementToError
    );

    alert("ไม่สามารถตรวจสอบข้อมูลการชำระเงินได้");
    return;
  }

  if (
    settlementsFrom?.length > 0 ||
    settlementsTo?.length > 0
  ) {
    alert(
      `ไม่สามารถลบ "${memberName}" ได้\n\n` +
      "สมาชิกคนนี้มีประวัติการชำระเงินอยู่\n" +
      "กรุณายกเลิกการชำระที่เกี่ยวข้องก่อน"
    );

    return;
  }

  // =====================================
  // CONFIRM DELETE
  // =====================================

  const confirmed = confirm(
    `ต้องการลบสมาชิก "${memberName}" ใช่หรือไม่?`
  );

  if (!confirmed) {
    return;
  }

  // =====================================
  // DELETE MEMBER
  // =====================================

  const { error: deleteError } =
    await supabaseClient
      .from("trip_members")
      .delete()
      .eq("id", memberId)
      .eq("trip_id", tripId);

  if (deleteError) {
    console.error(
      "Delete member error:",
      deleteError
    );

    alert(
      "ลบสมาชิกไม่สำเร็จ: " +
      deleteError.message
    );

    return;
  }

  await loadMembers(tripId);
  await loadExpenses(tripId);
  await calculateSettlements(tripId);
  await loadSettlementHistory(tripId);

  showToast(
  "ลบสมาชิกเรียบร้อยแล้ว"
);
}

async function openEditTrip() {
  resetSaveEditTripButton();

  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    alert("ไม่พบข้อมูลทริป");
    return;
  }

  const {
    data: trip,
    error
  } = await supabaseClient
    .from("trips")
    .select("*")
    .eq("id", tripId)
    .single();

  if (error) {
    console.error(
      "Load trip for edit error:",
      error
    );

    alert(
      "ไม่สามารถโหลดข้อมูลทริปได้: " +
      error.message
    );

    return;
  }

  document.getElementById("editTripName").value =
    trip.name;

  document.getElementById("editTripStartDate").value =
    trip.start_date;

  document.getElementById("editTripEndDate").value =
    trip.end_date;

  document.getElementById("editTripCurrency").value =
    trip.currency;

  document.getElementById(
    "editTripMessage"
  ).textContent = "";

  document
    .getElementById("editTripModal")
    .classList.remove("hidden");
}


function closeEditTrip() {
  document
    .getElementById("editTripModal")
    .classList.add("hidden");
}

async function saveEditTrip() {
  const saveButton =
    document.getElementById("saveEditTripBtn");

  // ป้องกันการกดซ้ำ
  if (saveButton.disabled) {
    return;
  }

  const tripId =
    localStorage.getItem("currentTripId");

  const name =
    document
      .getElementById("editTripName")
      .value
      .trim();

  const startDate =
    document.getElementById(
      "editTripStartDate"
    ).value;

  const endDate =
    document.getElementById(
      "editTripEndDate"
    ).value;

  const currency =
    document.getElementById(
      "editTripCurrency"
    ).value;

  const message =
    document.getElementById(
      "editTripMessage"
    );

  message.textContent = "";

  if (!tripId) {
    message.textContent =
      "ไม่พบข้อมูลทริป";
    return;
  }

  if (!name) {
    message.textContent =
      "กรุณากรอกชื่อทริป";
    return;
  }

  if (!startDate || !endDate) {
    message.textContent =
      "กรุณาเลือกวันที่เริ่มต้นและวันที่สิ้นสุด";
    return;
  }

  if (endDate < startDate) {
    message.textContent =
      "วันที่สิ้นสุดต้องไม่อยู่ก่อนวันที่เริ่มต้น";
    return;
  }

  // ========================================
// TRIP DATE GUARD
// ========================================

const dateGuard =
  await validateTripDateRange(
    tripId,
    startDate,
    endDate
  );

if (!dateGuard.valid) {
  message.textContent =
    dateGuard.message;

  showToast(
    dateGuard.message,
    dateGuard.systemError
      ? "ตรวจสอบข้อมูลไม่สำเร็จ"
      : "ไม่สามารถเปลี่ยนช่วงวันที่ได้",
    "error"
  );

  return;
}

// ========================================
// START LOADING
// ========================================

const loadingStartTime = Date.now();

saveButton.disabled = true;

saveButton.innerHTML = `
  <span class="btn-spinner"></span>
  <span>กำลังบันทึก...</span>
`;

saveButton.classList.add("is-loading");

  const {
    data: trip,
    error
  } = await supabaseClient
    .from("trips")
    .update({
      name,
      start_date: startDate,
      end_date: endDate,
      currency
    })
    .eq("id", tripId)
    .select()
    .single();

  if (error) {
    console.error(
      "Update trip error:",
      error
    );

    message.textContent =
      "แก้ไขทริปไม่สำเร็จ: " +
      error.message;

    resetSaveEditTripButton();

    return;
  }

  const elapsed =
  Date.now() - loadingStartTime;

const minimumLoadingTime = 500;

if (elapsed < minimumLoadingTime) {
  await new Promise((resolve) =>
    setTimeout(
      resolve,
      minimumLoadingTime - elapsed
    )
  );
}

resetSaveEditTripButton();

  closeEditTrip();

  document
    .getElementById("detailTripName")
    .textContent = trip.name;

  document
    .getElementById("detailTripDate")
    .textContent =
      `${formatDate(trip.start_date)} - ${formatDate(trip.end_date)}`;

  document
    .getElementById("detailTripCurrency")
    .textContent = trip.currency;
  
  showToast(
  "แก้ไขข้อมูลทริปเรียบร้อยแล้ว"
);
}

let currentDeleteTripName = "";


async function openDeleteTrip() {
  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    alert("ไม่พบข้อมูลทริป");
    return;
  }

  const {
    data: trip,
    error
  } = await supabaseClient
    .from("trips")
    .select("name")
    .eq("id", tripId)
    .single();

  if (error) {
    console.error(
      "Load trip for delete error:",
      error
    );

    alert(
      "ไม่สามารถโหลดข้อมูลทริปได้: " +
      error.message
    );

    return;
  }

  currentDeleteTripName = trip.name;

  document
    .getElementById("deleteTripExpectedName")
    .textContent = trip.name;

  document
    .getElementById("deleteTripConfirmName")
    .value = "";

  document
    .getElementById("deleteTripMessage")
    .textContent = "";

  document
    .getElementById("confirmDeleteTripBtn")
    .disabled = true;

  document
    .getElementById("deleteTripModal")
    .classList.remove("hidden");

  setTimeout(() => {
    document
      .getElementById("deleteTripConfirmName")
      .focus();
  }, 100);
}

function validateDeleteTripName() {
  const input =
    document
      .getElementById("deleteTripConfirmName")
      .value
      .trim();

  const button =
    document.getElementById(
      "confirmDeleteTripBtn"
    );

  const message =
    document.getElementById(
      "deleteTripMessage"
    );

  const isMatch =
    input === currentDeleteTripName;

  button.disabled = !isMatch;

  if (!input) {
    message.textContent = "";
    return;
  }

  if (!isMatch) {
    message.textContent =
      "ชื่อทริปไม่ตรง กรุณาพิมพ์ให้ตรงกับชื่อด้านบน";
    return;
  }

  message.textContent =
    "✓ ชื่อทริปถูกต้อง";
}

function closeDeleteTrip() {
  document
    .getElementById("deleteTripModal")
    .classList.add("hidden");

  currentDeleteTripName = "";
}

async function deleteTrip() {
  const tripId =
    localStorage.getItem("currentTripId");

  const typedName =
    document
      .getElementById("deleteTripConfirmName")
      .value
      .trim();

  const message =
    document.getElementById(
      "deleteTripMessage"
    );

  if (!tripId) {
    message.textContent =
      "ไม่พบข้อมูลทริป";
    return;
  }

  // เช็กชื่อซ้ำอีกครั้งก่อน DELETE
  if (
    !currentDeleteTripName ||
    typedName !== currentDeleteTripName
  ) {
    message.textContent =
      "ชื่อทริปไม่ตรง ไม่สามารถลบได้";
    return;
  }

  // Disable ปุ่มป้องกัน Double Click
  const button =
    document.getElementById(
      "confirmDeleteTripBtn"
    );

  button.disabled = true;
  button.textContent = "กำลังลบ...";

  const { error } = await supabaseClient
    .from("trips")
    .delete()
    .eq("id", tripId);

  if (error) {
    console.error(
      "Delete trip error:",
      error
    );

    message.textContent =
      "ลบทริปไม่สำเร็จ: " +
      error.message;

    button.disabled = false;
    button.textContent = "🗑 ลบทริปถาวร";

    return;
  }

  // Clear current trip
  localStorage.removeItem("currentTripId");

  currentDeleteTripName = "";

  // ปิด Modal + Detail
  document
    .getElementById("deleteTripModal")
    .classList.add("hidden");

  document
    .getElementById("tripDetail")
    .classList.add("hidden");

  // กลับ My Trips
  document
    .getElementById("mainApp")
    .classList.remove("hidden");

  button.textContent = "🗑 ลบทริปถาวร";

  await loadTrips();

  showToast(
  "ลบทริปเรียบร้อยแล้ว"
);
}

function updateSettlementSummary(payments) {
  const amountElement =
    document.getElementById(
      "pendingSettlementAmount"
    );

  const countElement =
    document.getElementById(
      "pendingSettlementCount"
    );

  if (!amountElement || !countElement) {
    return;
  }

  const totalCents = payments.reduce(
    (sum, payment) =>
      sum + payment.amount,
    0
  );

  const totalAmount =
    totalCents / 100;

  amountElement.textContent =
    `${totalAmount.toLocaleString("th-TH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })} บาท`;

  countElement.textContent =
    `${payments.length} รายการ`;
}

const CATEGORY_CONFIG = {
  Food: {
    label: "อาหาร",
    icon: "🍜",
    color: "#2563eb"
  },

  Transport: {
    label: "การเดินทาง",
    icon: "🚕",
    color: "#f59e0b"
  },

  Hotel: {
    label: "ที่พัก",
    icon: "🏨",
    color: "#7c3aed"
  },

  Shopping: {
    label: "ช้อปปิ้ง",
    icon: "🛍️",
    color: "#ec4899"
  },

  Activity: {
    label: "กิจกรรม",
    icon: "🎟️",
    color: "#10b981"
  },

  Other: {
    label: "อื่น ๆ",
    icon: "📌",
    color: "#64748b"
  }
};

async function loadCategoryBreakdown(tripId) {
  const container =
    document.getElementById(
      "categoryBreakdown"
    );

  if (!container) {
    console.error(
      "categoryBreakdown not found"
    );
    return;
  }

  const { data, error } = await supabaseClient
    .from("expenses")
    .select("amount, category")
    .eq("trip_id", tripId);

  if (error) {
    console.error(
      "Load category breakdown error:",
      error
    );

    return;
  }

  if (!data || data.length === 0) {
    showEmptyCategoryBreakdown();
    return;
  }

  const totals = {};

  let grandTotal = 0;

  data.forEach((expense) => {
    const amount =
      Number(expense.amount) || 0;

    const category =
      expense.category || "Other";

    if (!totals[category]) {
      totals[category] = 0;
    }

    totals[category] += amount;
    grandTotal += amount;
  });

  if (grandTotal <= 0) {
    showEmptyCategoryBreakdown();
    return;
  }

  const categories =
    Object.entries(totals)
      .map(([category, amount]) => {
        return {
          category,
          amount,
          percentage:
            (amount / grandTotal) * 100
        };
      })
      .sort(
        (a, b) => b.amount - a.amount
      );

  renderCategoryBreakdown(
    categories,
    grandTotal
  );
}

function showEmptyCategoryBreakdown() {
  const container =
    document.getElementById(
      "categoryBreakdown"
    );

  if (!container) {
    return;
  }

  container.innerHTML = `
    <div class="section-empty">
      <div>📊</div>

      <h3>ยังไม่มีข้อมูล</h3>

      <p>
        Breakdown จะแสดงเมื่อมีค่าใช้จ่าย
      </p>
    </div>
  `;
}

function renderCategoryBreakdown(
  categories,
  grandTotal
) {
  const container =
    document.getElementById(
      "categoryBreakdown"
    );

  let currentPercent = 0;

  const gradientParts =
    categories.map((item) => {
      const config =
        CATEGORY_CONFIG[item.category] ||
        CATEGORY_CONFIG.Other;

      const start =
        currentPercent;

      const end =
        currentPercent +
        item.percentage;

      currentPercent = end;

      return (
        `${config.color} ` +
        `${start}% ${end}%`
      );
    });

  const gradient =
    `conic-gradient(${gradientParts.join(",")})`;

  const legend = categories
    .map((item) => {
      const config =
        CATEGORY_CONFIG[item.category] ||
        CATEGORY_CONFIG.Other;

      const formattedAmount =
        item.amount.toLocaleString(
          "th-TH",
          {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          }
        );

      return `
        <div class="category-row">

          <div class="category-name">

            <span
              class="category-color"
              style="
                background:${config.color};
              "
            ></span>

            <span class="category-icon">
              ${config.icon}
            </span>

            <strong>
              ${escapeHtml(config.label)}
            </strong>

          </div>

          <div class="category-values">

            <strong>
              ${formattedAmount} บาท
            </strong>

            <span>
              ${item.percentage.toFixed(1)}%
            </span>

          </div>

        </div>
      `;
    })
    .join("");

  const totalFormatted =
    grandTotal.toLocaleString(
      "th-TH",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
    );

  container.innerHTML = `
    <div class="category-dashboard">

      <div class="donut-wrapper">

        <div
          class="category-donut"
          style="background:${gradient};"
        >

          <div class="donut-center">

            <span>รวม</span>

            <strong>
              ${totalFormatted}
            </strong>

            <small>บาท</small>

          </div>

        </div>

      </div>


      <div class="category-legend">

        ${legend}

      </div>

    </div>
  `;
}

function resetSaveExpenseButton() {
  const button =
    document.getElementById("saveExpenseBtn");

  if (!button) {
    return;
  }

  button.disabled = false;

  button.innerHTML = `
    <span>บันทึกค่าใช้จ่าย</span>
  `;

  button.classList.remove("is-loading");
}

function resetSaveEditExpenseButton() {
  const button =
    document.getElementById("saveEditExpenseBtn");

  if (!button) {
    return;
  }

  button.disabled = false;

  button.innerHTML = `
    <span>บันทึกการแก้ไข</span>
  `;

  button.classList.remove("is-loading");
}

function resetSaveTripButton() {
  const button =
    document.getElementById("saveTripBtn");

  if (!button) {
    return;
  }

  button.disabled = false;

  button.innerHTML = `
    <span>สร้างทริป</span>
  `;

  button.classList.remove("is-loading");
}

function resetSaveMemberButton() {
  const button =
    document.getElementById("saveMemberBtn");

  if (!button) {
    return;
  }

  button.disabled = false;

  button.innerHTML = `
    <span>เพิ่มสมาชิก</span>
  `;

  button.classList.remove("is-loading");
}

function resetSaveRenameMemberButton() {
  const button =
    document.getElementById("saveRenameMemberBtn");

  if (!button) {
    return;
  }

  button.disabled = false;

  button.innerHTML = `
    <span>บันทึก</span>
  `;

  button.classList.remove("is-loading");
}

function resetSaveEditTripButton() {
  const button =
    document.getElementById("saveEditTripBtn");

  if (!button) {
    return;
  }

  button.disabled = false;

  button.innerHTML = `
    <span>บันทึกการแก้ไข</span>
  `;

  button.classList.remove("is-loading");
}

function resetSettleButton(button) {
  if (!button) {
    return;
  }

  button.disabled = false;

  button.innerHTML = `
    <span>✓ ชำระแล้ว</span>
  `;

  button.classList.remove("is-loading");
}

function resetUndoSettlementButton(button) {
  if (!button) {
    return;
  }

  button.disabled = false;

  button.innerHTML = `
    <span>↩ ยกเลิก</span>
  `;

  button.classList.remove("is-loading");
}

let toastTimer = null;

function showToast(
  message,
  title = "สำเร็จ",
  type = "success"
) {
  const toast =
    document.getElementById("toast");

  const toastTitle =
    document.getElementById("toastTitle");

  const toastMessage =
    document.getElementById("toastMessage");

  const toastIcon =
    document.getElementById("toastIcon");

  if (
    !toast ||
    !toastTitle ||
    !toastMessage ||
    !toastIcon
  ) {
    console.error("Toast elements not found");
    return;
  }

  if (toastTimer) {
    clearTimeout(toastTimer);
  }

  // ล้างสถานะเดิม
  toast.classList.remove(
    "toast-success",
    "toast-error"
  );

  // ใส่สถานะใหม่
  if (type === "error") {
    toast.classList.add("toast-error");

    toastIcon.textContent = "!";
  } else {
    toast.classList.add("toast-success");

    toastIcon.textContent = "✓";
  }

  toastTitle.textContent = title;
  toastMessage.textContent = message;

  toast.classList.add("show");

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function resetTripLoadingState() {
  const loading =
    document.getElementById("tripLoadingState");

  if (!loading) {
    return;
  }

  loading.innerHTML = `
    <div class="trip-loading-spinner"></div>

    <h3>กำลังโหลดทริป...</h3>

    <p>
      กำลังเตรียมข้อมูลค่าใช้จ่ายและสมาชิก
    </p>
  `;
}


function showTripLoading() {
  const loading =
    document.getElementById("tripLoadingState");

  const content =
    document.getElementById("tripDetailContent");

  if (!loading || !content) {
    console.error(
      "tripLoadingState หรือ tripDetailContent ไม่พบใน HTML"
    );
    return;
  }

  resetTripLoadingState();

  loading.classList.remove("hidden");
  content.classList.add("hidden");
}


function hideTripLoading() {
  const loading =
    document.getElementById("tripLoadingState");

  const content =
    document.getElementById("tripDetailContent");

  if (!loading || !content) {
    return;
  }

  loading.classList.add("hidden");
  content.classList.remove("hidden");
}

function showTripLoadError(
  message = "ไม่สามารถโหลดข้อมูลทริปได้"
) {
  const loading =
    document.getElementById("tripLoadingState");

  const content =
    document.getElementById("tripDetailContent");

  if (!loading || !content) {
    return;
  }

  content.classList.add("hidden");
  loading.classList.remove("hidden");

  loading.innerHTML = `
    <div class="trip-load-error-icon">!</div>

    <h3>โหลดข้อมูลไม่สำเร็จ</h3>

    <p>${escapeHtml(message)}</p>

    <button
      type="button"
      class="retry-trip-btn"
      onclick="retryCurrentTrip()"
    >
      ลองอีกครั้ง
    </button>
  `;
}

function retryCurrentTrip() {
  const tripId =
    localStorage.getItem("currentTripId");

  if (!tripId) {
    showToast(
      "ไม่พบข้อมูลทริป กรุณากลับไปเลือกทริปใหม่",
      "ไม่สามารถลองใหม่ได้",
      "error"
    );

    return;
  }

  openTrip(tripId);
}

function validateExpenseAmount(rawValue) {
  const value = String(rawValue ?? "").trim();

  if (!value) {
    return {
      valid: false,
      message: "กรุณากรอกจำนวนเงิน"
    };
  }

  // อนุญาตเฉพาะตัวเลข และทศนิยมไม่เกิน 2 ตำแหน่ง
  const pattern = /^\d+(\.\d{1,2})?$/;

  if (!pattern.test(value)) {
    return {
      valid: false,
      message: "จำนวนเงินต้องมีทศนิยมไม่เกิน 2 ตำแหน่ง"
    };
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      valid: false,
      message: "จำนวนเงินต้องมากกว่า 0"
    };
  }

  return {
    valid: true,
    amount: amount
  };
}

async function validateExpenseDate(
  tripId,
  expenseDate
) {
  if (!expenseDate) {
    return {
      valid: false,
      message: "กรุณาเลือกวันที่ค่าใช้จ่าย"
    };
  }

  const {
    data: trip,
    error
  } = await supabaseClient
    .from("trips")
    .select("start_date, end_date")
    .eq("id", tripId)
    .single();

  if (error) {
    console.error(
      "Validate expense date error:",
      error
    );

    return {
      valid: false,
      systemError: true,
      message:
        "ไม่สามารถตรวจสอบวันที่ของทริปได้"
    };
  }

  if (
    trip.start_date &&
    expenseDate < trip.start_date
  ) {
    return {
      valid: false,
      message:
        `วันที่ค่าใช้จ่ายต้องไม่ก่อน ${formatDate(trip.start_date)}`
    };
  }

  if (
    trip.end_date &&
    expenseDate > trip.end_date
  ) {
    return {
      valid: false,
      message:
        `วันที่ค่าใช้จ่ายต้องไม่เกิน ${formatDate(trip.end_date)}`
    };
  }

  return {
    valid: true
  };
}

async function validateTripDateRange(
  tripId,
  newStartDate,
  newEndDate
) {
  const { data: expenses, error } =
    await supabaseClient
      .from("expenses")
      .select("expense_date")
      .eq("trip_id", tripId);

  if (error) {
    console.error(
      "Validate trip date range error:",
      error
    );

    return {
      valid: false,
      systemError: true,
      message:
        "ไม่สามารถตรวจสอบวันที่ค่าใช้จ่ายได้"
    };
  }

  // ถ้ายังไม่มี Expense สามารถแก้ช่วง Trip ได้ตามปกติ
  if (!expenses || expenses.length === 0) {
    return {
      valid: true
    };
  }

  const expenseDates =
    expenses
      .map((expense) => expense.expense_date)
      .filter(Boolean)
      .sort();

  const earliestExpenseDate =
    expenseDates[0];

  const latestExpenseDate =
    expenseDates[expenseDates.length - 1];

  if (
    earliestExpenseDate &&
    newStartDate > earliestExpenseDate
  ) {
    return {
      valid: false,
      message:
        `ไม่สามารถเปลี่ยนวันเริ่มทริปเป็น ${formatDate(newStartDate)} ได้ ` +
        `เพราะมีค่าใช้จ่ายตั้งแต่วันที่ ${formatDate(earliestExpenseDate)}`
    };
  }

  if (
    latestExpenseDate &&
    newEndDate < latestExpenseDate
  ) {
    return {
      valid: false,
      message:
        `ไม่สามารถเปลี่ยนวันสิ้นสุดทริปเป็น ${formatDate(newEndDate)} ได้ ` +
        `เพราะมีค่าใช้จ่ายถึงวันที่ ${formatDate(latestExpenseDate)}`
    };
  }

  return {
    valid: true
  };
}
