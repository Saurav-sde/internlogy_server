// import { resolve } from "node:dns";
// import prisma from "../config/prisma.js";
// import { enqueueEmail } from "../modules/notifications/notification.service.js";


// const BATCH_SIZE = 20;
// const LOCK_TIMEOUT = 2 * 60 * 1000;
// const POLLING_INTERVAL = 5000;


// type Delivery = {
//     id: string;
//     channel: "EMAIL" | "SMS" | "WHATSAPP";
// }


// const claimPendingDeliveries = async(): Promise<Delivery[]> => {
//     return prisma.$queryRaw<Delivery[]>`

    
//     `
// }


// const publishDelivery = async(delivery: Delivery) => {
//     switch (delivery.channel) {
//         case 'EMAIL':
//             enqueueEmail({
//                 deliveryId : ,
//                 recipient: ,
//                 templateId: ,
//                 variables: 
//             })
//             break;

//         case 'SMS':
            
//             break;
        
//         case 'WHATSAPP':
            
//             break;
    
//         default:
//             break;
//     }
// }


// // process one delivery
// const processDelivery = async(delivery: Delivery) => {
//     try {
//         await publishDelivery(delivery);
//     } catch (error) {
        
//     }
// }


// const startDispatcher = async() => {
//     console.log('Notification Dispatcher Started');


//     while(true) {
//         try {
//             const deliveries = await claimPendingDeliveries();

//             if(deliveries.length === 0) {
//                 await new Promise((resolve) => 
//                     setTimeout(resolve, POLLING_INTERVAL)
//                 );

//                 continue;
//             }

//             console.log(`Found ${deliveries.length} pending deliveries`);

//             await Promise.all(
//                 deliveries.map(processDelivery)
//             );

//         } catch (error) {
//             console.error('Dispatcher error: ', error);

//             await new Promise((resolve)=> 
//                 setTimeout(resolve, POLLING_INTERVAL)
//             ); 
//         }
//     }
// }


// startDispatcher();