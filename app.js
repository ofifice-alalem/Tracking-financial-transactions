// إدارة البيانات في localStorage
class FinanceTracker {
    constructor() {
        this.transactions = this.loadTransactions();
        this.people = this.loadPeople();
        this.init();
    }

    // تحميل العمليات من localStorage
    loadTransactions() {
        const data = localStorage.getItem('transactions');
        return data ? JSON.parse(data) : [];
    }

    // تحميل الأشخاص من localStorage
    loadPeople() {
        const data = localStorage.getItem('people');
        return data ? JSON.parse(data) : [];
    }

    // حفظ العمليات في localStorage
    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    // حفظ الأشخاص في localStorage
    savePeople() {
        localStorage.setItem('people', JSON.stringify(this.people));
    }

    // تهيئة التطبيق
    init() {
        this.setupEventListeners();
        this.updatePersonDropdowns();
        this.displayTransactions();
        this.updateSummary();
        this.updateOverallSummary();
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // نموذج إضافة العملية
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        // زر إضافة شخص جديد
        document.getElementById('addPersonBtn').addEventListener('click', () => {
            this.showAddPersonModal();
        });

        // حفظ الشخص الجديد
        document.getElementById('savePersonBtn').addEventListener('click', () => {
            this.saveNewPerson();
        });

        // إلغاء إضافة الشخص
        document.getElementById('cancelPersonBtn').addEventListener('click', () => {
            this.hideAddPersonModal();
        });

        // فلترة العمليات
        document.getElementById('filterPerson').addEventListener('change', () => {
            this.displayTransactions();
            this.updateSummary();
        });

        // مسح الفلتر
        document.getElementById('clearFilter').addEventListener('click', () => {
            document.getElementById('filterPerson').value = '';
            this.displayTransactions();
            this.updateSummary();
        });

        // تحديث زر إضافة الشخص عند تغيير الاختيار
        document.getElementById('personSelect').addEventListener('change', (e) => {
            // الزر يظهر دائماً الآن
        });
    }

    // إضافة عملية جديدة
    addTransaction() {
        const personName = document.getElementById('personSelect').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const type = document.getElementById('transactionType').value;
        const method = document.getElementById('paymentMethod').value;
        const notes = document.getElementById('notes').value;

        if (!personName || !amount) {
            alert('يرجى ملء جميع الحقول المطلوبة');
            return;
        }

        const transaction = {
            id: Date.now(),
            person: personName,
            amount: amount,
            type: type,
            method: method,
            notes: notes,
            date: new Date().toISOString()
        };

        this.transactions.push(transaction);
        this.saveTransactions();
        this.displayTransactions();
        this.updateSummary();
        this.updateOverallSummary();
        this.resetForm();
    }

    // إعادة تعيين النموذج
    resetForm() {
        document.getElementById('transactionForm').reset();
    }

    // عرض نافذة إضافة شخص جديد
    showAddPersonModal() {
        const modal = document.getElementById('addPersonModal');
        modal.classList.remove('hidden');
        modal.classList.add('show');
        this.displayPeopleList();
        document.getElementById('newPersonName').focus();
    }

    // إخفاء نافذة إضافة شخص جديد
    hideAddPersonModal() {
        const modal = document.getElementById('addPersonModal');
        modal.classList.add('hidden');
        modal.classList.remove('show');
        document.getElementById('newPersonName').value = '';
    }

    // حفظ شخص جديد
    saveNewPerson() {
        const name = document.getElementById('newPersonName').value.trim();
        if (!name) {
            alert('يرجى إدخال اسم الشخص');
            return;
        }

        if (this.people.includes(name)) {
            alert('هذا الشخص موجود بالفعل');
            return;
        }

        this.people.push(name);
        this.savePeople();
        this.updatePersonDropdowns();
        this.displayPeopleList();
        document.getElementById('personSelect').value = name;
        document.getElementById('newPersonName').value = '';
    }

    // تحديث قوائم الأشخاص المنسدلة
    updatePersonDropdowns() {
        const personSelect = document.getElementById('personSelect');
        const filterSelect = document.getElementById('filterPerson');

        // تحديث قائمة اختيار الشخص
        personSelect.innerHTML = '<option value="">اختر الشخص</option>';
        this.people.forEach(person => {
            personSelect.innerHTML += `<option value="${person}">${person}</option>`;
        });

        // تحديث قائمة الفلترة
        filterSelect.innerHTML = '<option value="">جميع الأشخاص</option>';
        this.people.forEach(person => {
            filterSelect.innerHTML += `<option value="${person}">${person}</option>`;
        });
    }

    // عرض العمليات
    displayTransactions() {
        const tbody = document.getElementById('transactionsTable');
        const filterPerson = document.getElementById('filterPerson').value;
        
        let filteredTransactions = this.transactions;
        if (filterPerson) {
            filteredTransactions = this.transactions.filter(t => t.person === filterPerson);
        }

        if (filteredTransactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: rgba(255,255,255,0.5); padding: 40px;">لا توجد عمليات</td></tr>';
            return;
        }

        // ترتيب العمليات حسب التاريخ (الأحدث أولاً)
        filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        tbody.innerHTML = filteredTransactions.map(transaction => {
            const date = new Date(transaction.date).toLocaleDateString('en-GB');
            const typeText = transaction.type === 'gave' ? '📤 أعطيت' : '📥 أخذت';
            const methodText = transaction.method === 'cash' ? '💵 كاش' : '🏦 حوالة';
            const typeClass = transaction.type === 'gave' ? 'transaction-type-gave' : 'transaction-type-took';

            return `
                <tr>
                    <td>${date}</td>
                    <td>${transaction.person}</td>
                    <td class="${typeClass}">${typeText}</td>
                    <td><span style="border: 1px solid ${transaction.type === 'gave' ? '#10b981' : '#ef4444'}; border-radius: 20px; background: ${transaction.type === 'gave' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; padding: 7px 15px; display: inline-block;">${transaction.amount.toFixed(2)} دينار</span></td>
                    <td>${methodText}</td>
                    <td style="color: rgba(255,255,255,0.6);">${transaction.notes || '-'}</td>
                    <td>
                        <button onclick="financeTracker.editTransaction(${transaction.id})" class="btn btn-secondary" style="padding: 6px 12px; margin-left: 5px; font-size: 12px;">
                            ✏️ تعديل
                        </button>
                        <button onclick="financeTracker.deleteTransaction(${transaction.id})" class="btn" style="background: #ef4444; color: white; padding: 6px 12px; font-size: 12px;">
                            🗑️ حذف
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // تحديث الملخص
    updateSummary() {
        const filterPerson = document.getElementById('filterPerson').value;
        const summarySection = document.getElementById('summarySection');

        if (!filterPerson) {
            summarySection.classList.add('hidden');
            return;
        }

        summarySection.classList.remove('hidden');

        const personTransactions = this.transactions.filter(t => t.person === filterPerson);
        
        let totalGave = 0;
        let totalTook = 0;

        personTransactions.forEach(transaction => {
            if (transaction.type === 'gave') {
                totalGave += transaction.amount;
            } else {
                totalTook += transaction.amount;
            }
        });

        const netBalance = totalGave - totalTook;

        document.getElementById('totalGave').textContent = `${totalGave.toFixed(2)} دينار`;
        document.getElementById('totalTook').textContent = `${totalTook.toFixed(2)} دينار`;
        
        const netBalanceElement = document.getElementById('netBalance');
        netBalanceElement.textContent = `${Math.abs(netBalance).toFixed(2)} ر.س`;
        
        if (netBalance > 0) {
            netBalanceElement.style.color = '#10b981';
            netBalanceElement.textContent = `المبلغ الذي تريده من ${filterPerson} هو ${netBalance.toFixed(2)} دينار`;
        } else if (netBalance < 0) {
            netBalanceElement.style.color = '#ef4444';
            netBalanceElement.textContent = `${filterPerson} يريد منك ${Math.abs(netBalance).toFixed(2)} دينار`;
        } else {
            netBalanceElement.style.color = '#7c3aed';
            netBalanceElement.textContent = 'متوازن';
        }
    }
    // عرض قائمة الأشخاص
    displayPeopleList() {
        const peopleList = document.getElementById('peopleList');
        
        if (this.people.length === 0) {
            peopleList.innerHTML = '<p style="color: rgba(255,255,255,0.6); text-align: center;">لا يوجد أشخاص</p>';
            return;
        }
        
        peopleList.innerHTML = this.people.map(person => {
            const personBalance = this.getPersonBalance(person);
            const canDelete = personBalance === 0;
            
            return `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; margin-bottom: 8px; background: rgba(124, 58, 237, 0.1); border-radius: 8px; border: 1px solid rgba(124, 58, 237, 0.2);">
                    <div>
                        <span style="color: #ffffff; font-weight: 600;">${person}</span>
                        <br>
                        <small style="color: rgba(255,255,255,0.6);">الرصيد: ${Math.abs(personBalance).toFixed(2)} دينار ${personBalance > 0 ? '(لك)' : personBalance < 0 ? '(عليك)' : '(متوازن)'}</small>
                    </div>
                    <button onclick="financeTracker.deletePerson('${person}')" 
                            class="btn" 
                            style="background: ${canDelete ? '#ef4444' : '#6b7280'}; color: white; padding: 6px 12px; font-size: 12px; ${!canDelete ? 'cursor: not-allowed; opacity: 0.5;' : ''}" 
                            ${!canDelete ? 'disabled' : ''}>
                        🗑️ حذف
                    </button>
                </div>
            `;
        }).join('');
    }
    
    // حساب رصيد شخص معين
    getPersonBalance(person) {
        const personTransactions = this.transactions.filter(t => t.person === person);
        let totalGave = 0;
        let totalTook = 0;
        
        personTransactions.forEach(transaction => {
            if (transaction.type === 'gave') {
                totalGave += transaction.amount;
            } else {
                totalTook += transaction.amount;
            }
        });
        
        return totalGave - totalTook;
    }
    
    // حذف شخص
    deletePerson(person) {
        const balance = this.getPersonBalance(person);
        
        if (balance !== 0) {
            alert(`لا يمكن حذف ${person} لأن الرصيد الصافي لا يساوي صفر\nالرصيد الحالي: ${Math.abs(balance).toFixed(2)} دينار ${balance > 0 ? '(لك)' : '(عليك)'}`);
            return;
        }
        
        if (confirm(`هل أنت متأكد من حذف ${person}؟`)) {
            this.people = this.people.filter(p => p !== person);
            this.savePeople();
            this.updatePersonDropdowns();
            this.displayPeopleList();
            
            // إعادة تعيين الفلتر إذا كان الشخص المحذوف مختاراً
            if (document.getElementById('filterPerson').value === person) {
                document.getElementById('filterPerson').value = '';
                this.updateSummary();
            }
        }
    }

    // تحديث الملخص الإجمالي
    updateOverallSummary() {
        let totalGave = 0;
        let totalTook = 0;

        this.transactions.forEach(transaction => {
            if (transaction.type === 'gave') {
                totalGave += transaction.amount;
            } else {
                totalTook += transaction.amount;
            }
        });

        const netBalance = totalGave - totalTook;

        document.getElementById('overallTotalGave').textContent = `${totalGave.toFixed(2)} دينار`;
        document.getElementById('overallTotalTook').textContent = `${totalTook.toFixed(2)} دينار`;
        
        const statusElement = document.getElementById('overallStatus');
        
        if (netBalance > 0) {
            statusElement.style.color = '#10b981';
            statusElement.textContent = `إجمالي الذي تريده هو ${netBalance.toFixed(2)} دينار`;
        } else if (netBalance < 0) {
            statusElement.style.color = '#ef4444';
            statusElement.textContent = `إجمالي الدين عليك هو ${Math.abs(netBalance).toFixed(2)} دينار`;
        } else {
            statusElement.style.color = '#7c3aed';
            statusElement.textContent = 'متوازن';
        }
    }
    // حذف عملية
    deleteTransaction(id) {
        if (confirm('هل أنت متأكد من حذف هذه العملية؟')) {
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.saveTransactions();
            this.displayTransactions();
            this.updateSummary();
            this.updateOverallSummary();
        }
    }

    // تعديل عملية
    editTransaction(id) {
        const transaction = this.transactions.find(t => t.id === id);
        if (!transaction) return;

        document.getElementById('personSelect').value = transaction.person;
        document.getElementById('amount').value = transaction.amount;
        document.getElementById('transactionType').value = transaction.type;
        document.getElementById('paymentMethod').value = transaction.method;
        document.getElementById('notes').value = transaction.notes || '';

        this.transactions = this.transactions.filter(t => t.id !== id);
        this.saveTransactions();
        this.displayTransactions();
        this.updateSummary();
        this.updateOverallSummary();
        
        document.getElementById('amount').focus();
    }
}

// تشغيل التطبيق عند تحميل الصفحة
let financeTracker;
document.addEventListener('DOMContentLoaded', () => {
    financeTracker = new FinanceTracker();
});