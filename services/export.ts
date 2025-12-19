import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getScans } from './storage';
import { Alert } from 'react-native';

/**
 * Exports the entire scan history as a CSV file.
 */
export async function exportHistoryToCSV() {
    try {
        const scans = await getScans();
        if (scans.length === 0) {
            Alert.alert('No History', 'There are no scans to export yet.');
            return;
        }

        // CSV Header
        let csvContent = 'Date,Product Name,Brand,Health Score\n';

        // CSV Rows
        scans.forEach(scan => {
            const date = new Date(scan.timestamp).toLocaleDateString();
            const name = (scan.product_name || '').replace(/,/g, ''); // Basic escaping
            const brand = (scan.brand || '').replace(/,/g, '');
            csvContent += `${date},${name},${brand},${scan.score}\n`;
        });

        const fileName = `food_scanner_history_${new Date().getTime()}.csv`;
        const fs: any = FileSystem;
        const filePath = `${fs.documentDirectory}${fileName}`;

        // Write file
        await fs.writeAsStringAsync(filePath, csvContent, {
            encoding: fs.EncodingType.UTF8,
        });

        // Share file
        if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(filePath, {
                mimeType: 'text/csv',
                dialogTitle: 'Export Scan History',
                UTI: 'public.comma-separated-values-text'
            });
        } else {
            Alert.alert('Error', 'Sharing is not available on this device');
        }
    } catch (error) {
        console.error('Export failed:', error);
        Alert.alert('Export Failed', 'An error occurred while generating the CSV.');
    }
}
