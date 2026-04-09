import { executeChild, log, proxyActivities, workflowInfo } from '@temporalio/workflow';
// Only import the activity types
import type * as activities from './activities';

const NUM_DATA_BLOBS = 10;
const SMALL_DATA_BLOB_SIZE = 1 * 1024; // 1 KB
const LARGE_DATA_BLOB_SIZE = 1 * 1024 * 1024; // 1 MB

const { generateRandomData, getLengthOfString } = proxyActivities<typeof activities>({
  scheduleToCloseTimeout: '1 minute',
});

export async function workingInSerial(): Promise<void> {
  const data = await Promise.all((new Array(NUM_DATA_BLOBS)).fill(null).map(() => generateRandomData(LARGE_DATA_BLOB_SIZE)));
  
  const counts: number[] = [];
  for (const blob of data) {
    const count = await getLengthOfString(blob);
    counts.push(count);
  }

  log.info('Counts of string lengths: %o', {counts});
}

export async function workingWithSmallData(): Promise<void> {
  const data = await Promise.all((new Array(NUM_DATA_BLOBS)).fill(null).map(() => generateRandomData(SMALL_DATA_BLOB_SIZE)));
  
  const counts = await Promise.all(data.map(blob => getLengthOfString(blob)));
  
  log.info('Counts of string lengths: %o', {counts});
}

export async function notWorkingWithLargeData(): Promise<void> {
  const data = await Promise.all((new Array(NUM_DATA_BLOBS)).fill(null).map(() => generateRandomData(LARGE_DATA_BLOB_SIZE)));
  
  const counts = await Promise.all(data.map(blob => getLengthOfString(blob)));
  
  log.info('Counts of string lengths: %o', {counts});
}

export async function runAllTests(): Promise<void> {
  log.info('Running workingInSerial workflow');
  await executeChild(workingInSerial, {
    workflowId: `${workflowInfo().workflowId}-working-in-serial`,
  })
    .then(() => log.info('Finished workingInSerial workflow successfully'))
    .catch(err => log.error('Error in workingInSerial workflow', {err}));

  log.info('Running workingWithSmallData workflow');
  await executeChild(workingWithSmallData, {
    workflowId: `${workflowInfo().workflowId}-working-with-small-data`,
  })
    .then(() => log.info('Finished workingWithSmallData workflow successfully'))
    .catch(err => log.error('Error in workingWithSmallData workflow', {err}));

  log.info('Running notWorkingWithLargeData workflow');
  await executeChild(notWorkingWithLargeData, {
    workflowId: `${workflowInfo().workflowId}-not-working-with-large-data`,
  })
    .then(() => log.info('Finished notWorkingWithLargeData workflow successfully'))
    .catch(err => log.error('Error in notWorkingWithLargeData workflow', {err}));
}
