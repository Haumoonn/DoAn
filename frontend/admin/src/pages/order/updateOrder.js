import { XMarkIcon } from '@heroicons/react/24/outline';

const UpdateOrderStatusModal = ({
    isOpen,
    onClose,
    selectedOrder,
    newStatus,
    onStatusChange,
    onUpdateStatus,
    updatingStatus
}) => {
    if (!isOpen) return null;

    // Status options
    const statusOptions = [
    { value: 'pending', label: '⏳ Chờ xác nhận', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'confirmed', label: '✅ Đã xác nhận', color: 'bg-blue-100 text-blue-800' },
    { value: 'completed', label: '🎉 Hoàn thành', color: 'bg-green-100 text-green-800' },
    { value: 'cancelled', label: '❌ Đã hủy', color: 'bg-red-100 text-red-800' }
];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Cập nhật trạng thái đơn hàng</h2>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                        >
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>
                    {selectedOrder && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-xl">
                            <div className="font-medium text-gray-900 mb-1">Đơn hàng #{selectedOrder.id}</div>
                            <div className="text-sm text-gray-500">{selectedOrder.username || 'Khách'}</div>
                        </div>
                    )}
                </div>

                {/* Body */}
                <div className="p-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Trạng thái mới
                            </label>
                            <select
                                value={newStatus}
                                onChange={(e) => onStatusChange(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:border-transparent"
                            >
                                {statusOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={updatingStatus}
                        className="px-5 py-2.5 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-all disabled:opacity-50"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={onUpdateStatus}
                        disabled={updatingStatus || !newStatus}
                        className="px-5 py-2.5 bg-[#4880FF] hover:bg-[#3666d9] text-white font-medium rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {updatingStatus ? 'Đang cập nhật...' : 'Cập nhật'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UpdateOrderStatusModal;