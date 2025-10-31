# 🎓 Crowdfunding For Education Using Blockchain

## 🌐 Overview
A **blockchain-powered crowdfunding platform** that connects **students** seeking educational support with **donors** who wish to fund their campaigns.  
The platform ensures **transparency**, **security**, and **trust** using **smart contracts** and supports **crypto (MetaMask)** and **INR (UPI/QR)** payments.

---

## 🚀 Features

### 🏠 Landing Page
- Simple homepage with clear instructions.
- Login options for **Student**, **Donor**, and **Admin**.
- Admin login is hidden (demo email login only).

### 🎓 Student Dashboard
- Create campaigns for educational donations.
- Upload **documents** for admin verification.
- Add **title**, **description**, **goal amount**, **end date**, and **campaign image**.
- Connect **MetaMask wallet** for crypto transactions.
- Provide **UPI ID** or **QR code** for INR donations.
- Track campaign status (Pending / Approved / Rejected).
- View donation history and total funds raised.

### 💸 Donor Dashboard
- View **verified campaigns**.
- Donate via:
  - 💠 **Crypto (MetaMask)** – with INR conversion visible.
  - 🇮🇳 **INR (UPI/QR)** – direct payment option.
- Validates donation amount (prevents over-donation).
- Download **donation receipts**.
- Maintain transaction history.

### 🛠️ Admin Dashboard
- Verify or reject student campaigns after checking documents.
- Approve campaigns to make them public.
- Track all transactions, donors, and students.
- Automatically collects **1% platform fee** from every crypto donation.
- Download submitted documents for review.

---

## 💡 Smart Contract (Solidity)

The platform uses a **Solidity smart contract** to manage campaigns, donations, and platform fees securely.

### Key Contract Functions
- `createCampaign()` – Students create campaigns.
- `approveCampaign()` – Admin approves verified campaigns.
- `donateToCampaign()` – Donors send crypto via MetaMask.
- `getDonations()` – Returns full donation history for transparency.

---

## 🧠 Tech Stack

| Layer | Technologies |
|-------|---------------|
| **Frontend** | React.js, TailwindCSS |
| **Blockchain** | Solidity, Hardhat, Ethers.js |
| **Wallet** | MetaMask |
| **Storage** | IPFS / Arweave (for documents & images) |
| **Backend (optional)** | Node.js + Express (for INR/UPI donation tracking) |
| **Database** | MongoDB / PostgreSQL |

---

## 📸 Screenshots

### 🏠 Landing Page
![Screenshot 1](https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain/blob/main/images/Screenshot%202025-10-09%20221322.png)

### 🔐 Login Options
![Screenshot 2](https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain/blob/main/images/Screenshot%202025-10-09%20221342.png)

### 🎓 Student Dashboard – Create Campaign
![Screenshot 3](https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain/blob/main/images/Screenshot%202025-10-09%20221431.png)

### 📄 Document Upload for Verification
![Screenshot 4](https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain/blob/main/images/Screenshot%202025-10-09%20221445.png)

### 💸 Donor Dashboard – Donation Page
![Screenshot 5](https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain/blob/main/images/Screenshot%202025-10-09%20221507.png)

### 🧾 Donor – Receipt Download
![Screenshot 6](https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain/blob/main/images/Screenshot%202025-10-09%20221759.png)

### 🛠️ Admin Dashboard – Verification
![Screenshot 7](https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain/blob/main/images/Screenshot%202025-10-10%20205824.png)

### ✅ Admin – Campaign Approval
![Screenshot 8](https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain/blob/main/images/Screenshot%202025-10-10%20205858.png)

## ⚙️ Installation & Setup

```bash
# Clone the repository
git clone https://github.com/Shreevatsags/Crowdfunding-For-Education-Using-Blockchain.git

# Navigate to project folder
cd Crowdfunding-For-Education-Using-Blockchain

# Install dependencies
npm install

# Start development server
npm run dev

# Compile the contract
npx hardhat compile

# Deploy to a testnet (e.g., Sepolia)
npx hardhat run scripts/deploy.js --network sepolia
```

## 👨‍💻 Developed By

Shreevatsa G S
